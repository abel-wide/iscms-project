export const GRADES = [
  'KG',
  'Grade 1',
  'Grade 2',
  'Grade 3',
  'Grade 4',
  'Grade 5',
  'Grade 6',
  'Grade 7',
  'Grade 8'
];

export function validatePassword(password, language = 'en') {
  const errors = [];
  if (password.length < 8) {
    errors.push(language === 'am' ? 'ቢያንስ 8 ፊደላት' : 'At least 8 characters');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push(language === 'am' ? 'ቢያንስ አንድ ትልቅ ፊደል (A-Z)' : 'At least one uppercase letter (A-Z)');
  }
  if (!/[a-z]/.test(password)) {
    errors.push(language === 'am' ? 'ቢያንስ አንድ ትንሽ ፊደል (a-z)' : 'At least one lowercase letter (a-z)');
  }
  if (!/[0-9]/.test(password)) {
    errors.push(language === 'am' ? 'ቢያንስ አንድ ቁጥር (0-9)' : 'At least one number (0-9)');
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push(language === 'am' ? 'ቢያንስ አንድ ልዩ ምልክት (!@#$%^&*)' : 'At least one special character (!@#$%^&*)');
  }
  return errors;
}
