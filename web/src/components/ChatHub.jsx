import { useState, useEffect, useRef } from 'react';
import API from '../services/api';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../context/useLanguage';
import { AcademicCapIcon, SparklesIcon, ChatBubbleIcon } from './DashboardIcons';

export default function ChatHub({ title = 'Communication Hub' }) {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const currentUserId = (user?.id || user?._id)?.toString();

  const [conversations, setConversations] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingConv, setLoadingConv] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Helper to extract user ID safely
  const getUserId = (u) => (u?._id || u?.id)?.toString();

  // Load conversations
  const fetchConversations = async () => {
    try {
      const res = await API.get('/messages/conversations');
      if (res.data?.success) {
        setConversations(Array.isArray(res.data.data) ? res.data.data : []);
      }
    } catch (err) {
      console.error('Error fetching conversations:', err);
    } finally {
      setLoadingConv(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    API.get('/messages/conversations')
      .then((res) => {
        if (!cancelled && res.data?.success) {
          setConversations(Array.isArray(res.data.data) ? res.data.data : []);
        }
      })
      .catch((err) => console.error('Error fetching conversations:', err))
      .finally(() => {
        if (!cancelled) setLoadingConv(false);
      });

    API.get('/messages/contacts')
      .then((res) => {
        if (!cancelled && res.data?.success) {
          setContacts(Array.isArray(res.data.data) ? res.data.data : []);
        }
      })
      .catch((err) => console.error('Error fetching contacts:', err));

    return () => { cancelled = true; };
  }, []);

  // Load message history with selected user
  const fetchMessages = async (otherUserId) => {
    if (!otherUserId) return;
    try {
      const res = await API.get(`/messages/history/${otherUserId}`);
      if (res.data?.success) {
        setMessages(Array.isArray(res.data.data) ? res.data.data : []);
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
    } finally {
      setLoadingMessages(false);
    }
  };

  // Poll for messages when a chat is open
  useEffect(() => {
    const otherId = getUserId(selectedUser);
    if (!otherId) return;

    const timer = setTimeout(() => {
      setLoadingMessages(true);
      fetchMessages(otherId);
    }, 0);

    const interval = setInterval(() => {
      fetchMessages(otherId);
      fetchConversations();
    }, 3000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [selectedUser]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const otherId = getUserId(selectedUser);
    if (!newMessage.trim() || !otherId || sending) return;

    const messageText = newMessage.trim();
    setNewMessage('');
    setSending(true);

    try {
      const res = await API.post('/messages', {
        recipientId: otherId,
        text: messageText,
      });

      if (res.data?.success) {
        setMessages((prev) => [...prev, res.data.data]);
        fetchConversations();
      }
    } catch (err) {
      console.error('Error sending message:', err);
      alert('Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = (conversations || []).filter((c) =>
    c.user?.fullName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredContacts = (contacts || []).filter((c) =>
    c.fullName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayTitle = 
    title === 'Teacher-Parent Communication Hub' ? (t('teacherParentHub') || title) :
    title === 'School Communication Hub' ? (t('schoolCommHub') || title) :
    title === 'Communication Hub' ? (t('communicationHub') || title) :
    (t(title) || title);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[calc(100vh-140px)] min-h-[500px]">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <ChatBubbleIcon className="w-5 h-5 text-indigo-600" />
            {displayTitle}
          </h2>
          <p className="text-xs text-slate-500">
            {user?.role === 'parent'
              ? (t('parentCommunicationSubtitle') || "Direct, secure communication with your child's teachers")
              : (t('directCommunicationSubtitle') || 'Direct communication with enrolled student parents')}
          </p>
        </div>
        <button
          onClick={() => setShowNewChatModal(true)}
          className="text-xs md:text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2 rounded-xl transition shadow-sm flex items-center gap-1.5"
        >
          <span>+</span> {t('newChat') || 'New Chat'}
        </button>
      </div>

      {/* Main Chat Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Conversations List */}
        <div
          className={`w-full md:w-80 lg:w-96 border-r border-slate-200 flex flex-col bg-slate-50/50 ${
            selectedUser ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="p-3 border-b border-slate-200 bg-white">
            <input
              type="text"
              placeholder={t('searchConversations') || 'Search conversations...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-100 rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loadingConv ? (
              <div className="p-8 text-center text-xs text-slate-400">{t('loadingConversations') || 'Loading conversations...'}</div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                <p>{t('noConversationsYet') || 'No active conversations yet.'}</p>
                <p className="mt-1">{t('clickNewChatToStart') || 'Click "+ New Chat" to start messaging.'}</p>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const convUserId = getUserId(conv.user);
                const isSelected = getUserId(selectedUser) === convUserId;
                const lastMsgSenderId = (
                  conv.lastMessage?.sender?._id ||
                  conv.lastMessage?.sender?.id ||
                  conv.lastMessage?.sender
                )?.toString();
                const isLastMsgMine = currentUserId && lastMsgSenderId === currentUserId;

                return (
                  <button
                    key={convUserId || conv.user?.email || conv.lastMessage?._id}
                    onClick={() => setSelectedUser(conv.user)}
                    className={`w-full text-left p-3.5 transition flex items-start gap-3 ${
                      isSelected ? 'bg-indigo-50/90 border-l-4 border-indigo-600' : 'hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold flex items-center justify-center text-sm shadow-sm flex-shrink-0">
                      {conv.user?.fullName?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <p className="text-sm font-semibold text-slate-800 truncate">
                          {conv.user?.fullName}
                        </p>
                        <span className="text-[10px] text-slate-400">
                          {conv.lastMessage?.createdAt
                            ? new Date(conv.lastMessage.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : ''}
                        </span>
                      </div>

                      {/* Student info for teachers, homeroom teacher badge for parents */}
                      {conv.user?.role === 'parent' && conv.user?.children?.length > 0 && (
                        <p className="text-[11px] font-semibold text-emerald-700 truncate flex items-center gap-1">
                          <AcademicCapIcon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{conv.user.children.map((c) => `${c.studentName} (${c.className})`).join(', ')}</span>
                        </p>
                      )}
                      {conv.user?.role === 'teacher' && conv.user?.isChildHomeroomTeacher && (
                        <div className="mt-0.5 mb-1">
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border border-amber-200 px-1.5 py-0.5 rounded inline-flex items-center gap-1">
                            <SparklesIcon className="w-3 h-3 shrink-0" />
                            {language === 'am' ? 'የልጅዎ ክፍል ተጠሪ' : "Child's Homeroom Teacher"}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate mt-1">
                        {isLastMsgMine && (
                          <span
                            className={`font-semibold text-[10px] px-1.5 py-0.5 rounded ${
                              conv.lastMessage?.read
                                ? 'bg-emerald-100 text-emerald-800 font-bold'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                            title={
                              conv.lastMessage?.read
                                ? (language === 'am' ? 'ተነቧል' : 'Read')
                                : (language === 'am' ? 'ደርሷል' : 'Delivered')
                            }
                          >
                            {conv.lastMessage?.read
                              ? (language === 'am' ? '✓✓ ተነቧል' : '✓✓ Read')
                              : (language === 'am' ? '✓ ደርሷል' : '✓ Delivered')}
                          </span>
                        )}
                        <span className="truncate">{conv.lastMessage?.text || (language === 'am' ? 'ምንም መልዕክት የለም' : 'No messages')}</span>
                      </div>

                      <span className="inline-block mt-1 text-[10px] font-medium uppercase px-1.5 py-0.5 rounded bg-slate-200 text-slate-600">
                        {t(conv.user?.role) || conv.user?.role}
                      </span>
                    </div>

                    {conv.unreadCount > 0 && (
                      <span className="shrink-0 bg-emerald-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm animate-pulse">
                        {conv.unreadCount} {language === 'am' ? 'አዲስ' : 'new'}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Message Window */}
        <div className={`flex-1 flex flex-col bg-slate-50 ${!selectedUser ? 'hidden md:flex' : 'flex'}`}>
          {selectedUser ? (
            <>
              {/* Chat Active Header */}
              <div className="px-5 py-3 border-b border-slate-200 bg-white flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="md:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
                  >
                    ←
                  </button>
                  <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm">
                    {selectedUser.fullName?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">{selectedUser.fullName}</h3>
                    {selectedUser.role === 'parent' && selectedUser.children?.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                        {selectedUser.children.map((c, i) => (
                          <span
                            key={i}
                            className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md inline-flex items-center gap-1"
                          >
                            <AcademicCapIcon className="w-3.5 h-3.5 shrink-0" />
                            {c.studentName} • {language === 'am' ? 'ክፍል' : 'Class'} {c.className} ({c.gradeLevel})
                          </span>
                        ))}
                        {selectedUser.hasHomeroomChildWithMe && (
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded-md inline-flex items-center gap-1">
                            <SparklesIcon className="w-3 h-3 shrink-0" />
                            {language === 'am' ? 'እርስዎ የክፍል ተጠሪ ነዎት' : 'You are Homeroom Teacher'}
                          </span>
                        )}
                      </div>
                    ) : selectedUser.role === 'teacher' && selectedUser.isChildHomeroomTeacher ? (
                      <div className="mt-0.5">
                        <span className="text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                          <SparklesIcon className="w-3 h-3 shrink-0" />
                          {language === 'am' ? 'የልጅዎ ክፍል ተጠሪ መምህር' : "Child's Homeroom Teacher"}{' '}
                          {selectedUser.homeroomFor
                            ?.map((h) => `(${h.studentName} - ${h.className})`)
                            .join(', ')}
                        </span>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500 capitalize">
                        {t(selectedUser.role) || selectedUser.role} • {selectedUser.email}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Messages Scroll Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loadingMessages ? (
                  <div className="text-center py-8 text-xs text-slate-400">
                    {language === 'am' ? 'የውይይት ታሪክ በመጫን ላይ...' : 'Loading chat history...'}
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <p className="text-xs">
                      {language === 'am'
                        ? `ከ${selectedUser.fullName} ጋር እስካሁን መልዕክት የለም።`
                        : `No messages yet with ${selectedUser.fullName}.`}
                    </p>
                    <p className="text-[11px] mt-1 text-indigo-600">
                      {language === 'am' ? 'ውይይት ለመጀመር ሰላምታ ይላኩ!' : 'Send a greeting to start chatting!'}
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const senderId = (msg.sender?._id || msg.sender?.id || msg.sender)?.toString();
                    const isMe = Boolean(currentUserId && senderId === currentUserId);

                    return (
                      <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[85%] md:max-w-[70%] rounded-2xl px-4 py-3 text-sm shadow-sm transition ${
                            isMe
                              ? 'bg-indigo-600 text-white rounded-br-none'
                              : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                          }`}
                        >
                          <p className="break-words leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                          {/* Message Footer: Timestamp and Read/Delivered status for sender only */}
                          <div
                            className={`mt-2 pt-1 border-t flex items-center justify-between gap-3 ${
                              isMe ? 'border-indigo-500/50 text-indigo-100' : 'border-slate-100 text-slate-400'
                            }`}
                          >
                            <span className="text-[10px]">
                              {new Date(msg.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>

                            {/* Status: ONLY for sender (isMe). Recipient has no ticks/badges! */}
                            {isMe && (
                              msg.read ? (
                                <span
                                  className="inline-flex items-center gap-1 font-bold text-[10px] px-2 py-0.5 rounded-full shadow-xs bg-emerald-500 text-white"
                                  title={
                                    msg.readAt
                                      ? (language === 'am'
                                        ? `ተነቧል በ ${new Date(msg.readAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                                        : `Read at ${new Date(msg.readAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`)
                                      : (language === 'am' ? 'ተነቧል' : 'Read')
                                  }
                                >
                                  <span>✓✓</span>
                                  <span>{language === 'am' ? 'ተነቧል' : 'Read'}</span>
                                </span>
                              ) : (
                                <span
                                  className="inline-flex items-center gap-1 font-semibold text-[10px] px-2 py-0.5 rounded-full bg-indigo-700/60 text-indigo-100 border border-indigo-400/30"
                                  title={language === 'am' ? 'ደርሷል ግን እስካሁን አልተነበበም' : 'Delivered, not yet read'}
                                >
                                  <span className="font-bold">✓</span>
                                  <span>{language === 'am' ? 'ደርሷል' : 'Delivered'}</span>
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Field */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 bg-white flex gap-2">
                <input
                  type="text"
                  placeholder={
                    language === 'am'
                      ? `ለ ${selectedUser.fullName} መልእክት ይጻፉ...`
                      : `Write a message to ${selectedUser.fullName}...`
                  }
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 px-4 py-2.5 text-sm bg-slate-100 rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim() || sending}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-xl font-medium text-sm transition shadow-sm"
                >
                  {sending ? '...' : (t('send') || 'Send')}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center p-8 text-slate-400 my-auto">
              <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center">
                <ChatBubbleIcon className="w-7 h-7" />
              </div>
              <p className="text-sm font-semibold text-slate-600">
                {t('selectConversationToStart') || 'Select a conversation or start a new chat'}
              </p>
              <p className="text-xs mt-1">
                {t('secureCommSubtitle') || 'Communicate securely regarding student progress, assignments & updates.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* New Chat Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-800">
                {t('startChatWithTeacherOrParent') || 'Start Chat with a'}{' '}
                {user?.role === 'parent'
                  ? (language === 'am' ? 'መምህር' : 'Teacher')
                  : (language === 'am' ? 'ወላጅ' : 'Parent')}
              </h3>
              <button
                onClick={() => setShowNewChatModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg"
              >
                ✕
              </button>
            </div>

            <div className="mb-4">
              <input
                type="text"
                placeholder={t('searchByName') || 'Search by name...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-100 rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
              {filteredContacts.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">{t('noContactsFound') || 'No contacts found'}</p>
              ) : (
                filteredContacts.map((contact, idx) => (
                  <button
                    key={getUserId(contact) || contact.email || `contact-${idx}`}
                    onClick={() => {
                      setSelectedUser(contact);
                      setShowNewChatModal(false);
                    }}
                    className="w-full text-left p-3 hover:bg-indigo-50 rounded-xl transition flex items-center gap-3"
                  >
                    <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm">
                      {contact.fullName?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-slate-800 truncate">{contact.fullName}</p>
                        {contact.isChildHomeroomTeacher && (
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <SparklesIcon className="w-3 h-3 shrink-0" />
                            {language === 'am' ? 'ክፍል ተጠሪ' : 'Homeroom'}
                          </span>
                        )}
                        {contact.hasHomeroomChildWithMe && (
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <SparklesIcon className="w-3 h-3 shrink-0" />
                            {language === 'am' ? 'የክፍልዎ ተማሪ ወላጅ' : 'Homeroom Student Parent'}
                          </span>
                        )}
                      </div>

                      {contact.role === 'parent' && contact.children?.length > 0 && (
                        <p className="text-xs font-semibold text-emerald-700 mt-0.5 flex items-center gap-1">
                          <AcademicCapIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{language === 'am' ? 'ልጅ:' : 'Child:'} {contact.children.map((c) => `${c.studentName} (${language === 'am' ? 'ክፍል' : 'Class'} ${c.className})`).join(', ')}</span>
                        </p>
                      )}

                      {contact.role === 'teacher' && contact.homeroomFor?.length > 0 && (
                        <p className="text-xs text-amber-700 mt-0.5">
                          {language === 'am'
                            ? `የ${contact.homeroomFor.map((h) => `${h.studentName} (${h.className})`).join(', ')} ክፍል ተጠሪ`
                            : `Homeroom teacher for ${contact.homeroomFor.map((h) => `${h.studentName} (${h.className})`).join(', ')}`}
                        </p>
                      )}

                      <p className="text-xs text-slate-400 capitalize">
                        {t(contact.role) || contact.role} • {contact.email}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
