export const ZONES = [
  { name: 'Web Development', color: '#2ea8ff', skills: ['HTML5', 'CSS3', 'JavaScript', 'React.js'] },
  { name: 'Programming', color: '#ffd04a', skills: ['Python', 'JavaScript', 'Programming Fundamentals'] },
  { name: '3D & Creative Tech', color: '#c35bff', skills: ['Three.js', 'React Three Fiber', '3D Web Development', 'UI/UX Design'] },
  { name: 'Artificial Intelligence', color: '#4ae8ff', skills: ['AI Integration', 'AI Agents', 'API Integration', 'Computer Vision Fundamentals'] },
  { name: 'Development Tools', color: '#7c8cff', skills: ['Visual Studio Code', 'Git', 'GitHub', 'Blender (Learning)'] },
  { name: 'Cybersecurity (learning)', color: '#35ff9a', skills: ['Ethical Hacking Fundamentals', 'Network Security Fundamentals', 'Information Gathering (OSINT)', 'Network Scanning', 'Vulnerability Assessment Fundamentals', 'Web Security Fundamentals', 'Wi-Fi Security Fundamentals', 'CIA Triad', 'Cryptography Fundamentals'] },
]
// six zones on a ring, leaving the front open as the entrance
export const spot = (i: number, r = 11): [number, number, number] => { const a = (i * 60 + 30) * Math.PI / 180; return [Math.sin(a) * r, 0, Math.cos(a) * r] }
