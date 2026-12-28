const mongoose = require('mongoose');

const DEFAULT_POLICY_AM = `ውድ የተማሪዎቻችን ወላጅች እንደምን ቆያችሁ በመጀመሪያ ትምህርት ቤታችን ምርጫችሁ ስላደረጋችሁት ከልብ ምስጋናችን እናቀርባለን በመቀጠልም አንዳንድ የትምህርት ቤታችን ህግና ደንብ እንዲሁም የወርሃዊ የክፍያ ስርዓት እንደሚከተለው የምናሳውቃችሁ ይሆናል!!🙏
1. የትምህርት ቤታችን ህግና ደንብ በተመለከተ:-
- የተማሪዎች ምዝገባ በተባለው ሰዓት መመዝገብና ያጋጠሙ ችግሮች ካሉ በጊዜው ማሳወቅ
- ስለ ልጅዎት የሚፈልጉት ነገር ካለ በራስዎ ዳሽ ቦርድ ስር ባለው መልዕክት መለዋወጫ በመጠቀም መጠየቅም ማስተላለፍም ይችላሉ
- በተባለው ሰዓት የልጅዎትን ወርሃዊ ክፍያ ካልፈጸሙ ቅጣት ያለው መሆኑ እንዲያውቁልን እንፈልጋለን
- ልጅዎት በተለያየ አጋጣሚ ትምህርት ቤት መገኘት ማይችልባቸው አጋጣሚዎች ሲፈጠሩ አስቀድመው በመልዕክት መስጫው እንዲያሳውቁን እንፈልጋለን
- ለተለያዩ ጉዳዮች በአካል እንዲገኙልን ብለን ስንጠይቅ በተባለው ጊዜ እንዲገኙልን ጥሪያችንን እናስተላልፋለን
2. ትምህርት ቤታችን የክፍያ ስርዓት በተመለከተ:-
- የትምህርት ቤታችን የአንድ ተማሪ የወርሃዊ ክፍያ 1500ብር ነው
- ክፍያውን ከፈጸሙ በኋላ ሪስትዎን ወደ ፋይል ማውረድዎን እንዳይዘነጉ እንፈልጋለን
- የወርሃዊ ክፍያ አንድ ቀን ሳይከፍሉ የሚያልፍ ከሆነ የ200 ብር ቅጣት አለው
- የወርሃዊ ክፍያ ሁለት ቀን ሳይከፍሉ የሚያልፍ ከሆነ የ400 ብር ቅጣት አለው
- የወርሃዊ ክፍያ ሦስት ቀን ሳይከፍሉ የሚያልፍ ከሆነ የ500 ብር ቅጣት አለው
- የወርሃዊ ክፍያ አምስትና ከዚያ በላይ ቀን ሳይከፍሉ የሚያሳልፉ ከሆነ ክፍያ መፈጸም የማይችሉ ይሆንና በአካል ወደ ትምህርት ቤታችን መገኘት አለቦት።`;

const DEFAULT_POLICY_EN = `Dear Parents of our students, greetings! First, we sincerely thank you for choosing our school. Below, we would like to inform you of our school's rules and regulations as well as our monthly tuition payment system:
1. Regarding Our School Rules and Regulations:
- Complete student registration on schedule and report any issues promptly.
- For any inquiries about your child, you may ask or send messages using the messaging tool available inside your dashboard.
- Please be aware that failure to pay your child's monthly tuition within the designated 30-day window incurs a late fee penalty.
- Whenever your child is unable to attend school due to any circumstance, please notify us in advance via the messaging tool.
- When we request your in-person attendance for various matters, please arrive at the scheduled time.
2. Regarding Our School Monthly Payment System:
- The monthly school fee per student is 1500 Birr, payable within 30 days from the billing activation date.
- After completing your payment, please remember to download and save your receipt file.
- If the monthly payment is 1 day overdue (after the 30-day window), a 200 Birr late penalty applies (1700 Birr total).
- If the monthly payment is 2 days overdue, a 400 Birr late penalty applies (1900 Birr total).
- If the monthly payment is 3 days overdue, a 500 Birr late penalty applies (2000 Birr total).
- If the monthly payment is 5 or more days overdue, online payment will be blocked and you must come to the school in person.`;

const schoolPolicySchema = new mongoose.Schema({
  key: {
    type: String,
    default: 'parent_rules_and_payment_policy',
    unique: true
  },
  policyAm: {
    type: String,
    default: DEFAULT_POLICY_AM
  },
  policyEn: {
    type: String,
    default: DEFAULT_POLICY_EN
  },
  isPublishedToParents: {
    type: Boolean,
    default: true
  },
  lastPublishedAt: {
    type: Date,
    default: null
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, { timestamps: true });

schoolPolicySchema.statics.DEFAULT_POLICY_AM = DEFAULT_POLICY_AM;
schoolPolicySchema.statics.DEFAULT_POLICY_EN = DEFAULT_POLICY_EN;

module.exports = mongoose.model('SchoolPolicy', schoolPolicySchema);
