import { Member, Task, Content, Idea, Activity } from '../types';

export const sampleMembers: Member[] = [
  { id: 'm1', nickname: 'เอ็มมี่', role: 'Social Lead / Editor', avatarColor: 'from-pink-500 to-rose-500' },
  { id: 'm2', nickname: 'บอส', role: 'Content Creator / Host', avatarColor: 'from-blue-500 to-indigo-500' },
  { id: 'm3', nickname: 'นลิน', role: 'Video Editor', avatarColor: 'from-purple-500 to-violet-500' },
  { id: 'm4', nickname: 'แจ็ค', role: 'Graphic Designer', avatarColor: 'from-amber-500 to-orange-500' },
  { id: 'm5', nickname: 'เกรซ', role: 'Admin / Copywriter', avatarColor: 'from-emerald-500 to-teal-500' },
];

// Helper to get formatted relative dates
const getRelativeDate = (offsetDays: number): string => {
  const d = new Date('2026-06-24T20:41:59-07:00'); // current mock time is 2026-06-24
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

export const sampleTasks = (currentUserId: string = 'm1'): Task[] => [
  {
    id: 't1',
    title: 'ถ่ายคลิปรีวิวโซฟาปรับนอนอัจฉริยะ',
    description: 'ถ่ายคลิปความยาว 1-2 นาที เน้นรีวิวความสบายของโซฟาและฟังก์ชันปุ่มปรับพิงด้วยระบบไฟฟ้า สำหรับลง TikTok & Shorts',
    assigneeId: 'm2', // บอส
    dueDate: getRelativeDate(0), // Today
    link: 'https://docs.google.com/document/d/1example',
    status: 'doing',
    isUrgent: true,
  },
  {
    id: 't2',
    title: 'ออกแบบแบนเนอร์โปรโมชัน Mid-Year Sale',
    description: 'แบนเนอร์โปรโมชันลดสูงสุด 50% ขนาด 1:1 และ 16:9 คุมโทนสีส้มทองหรูหรา',
    assigneeId: 'm4', // แจ็ค
    dueDate: getRelativeDate(1), // Tomorrow
    link: 'https://drive.google.com/drive/example',
    status: 'todo',
    isUrgent: false,
  },
  {
    id: 't3',
    title: 'ตัดต่อคลิปพาทัวร์โชว์รูมสไตล์มินิมอล',
    description: 'ใส่เพลงน่ารักๆ คุมโทนภาพสว่างๆ อบอุ่น เน้นการเดินชมโซนแต่งห้องนั่งเล่นสไตล์ญี่ปุ่น',
    assigneeId: 'm3', // นลิน
    dueDate: getRelativeDate(0), // Today
    status: 'review',
    isUrgent: false,
  },
  {
    id: 't4',
    title: 'เขียนสคริปต์วิดีโอ "3 วิธีจัดห้องนอนเล็กให้ดูกว้าง"',
    description: 'คอนเทนต์ความรู้ สอดแทรกสินค้า เตียงนอนพับได้ และกระจกเงาติดผนังบานใหญ่',
    assigneeId: currentUserId, // Current user
    dueDate: getRelativeDate(-2), // Overdue (2 days ago)
    status: 'doing',
    isUrgent: true,
  },
  {
    id: 't5',
    title: 'โพสต์รูปเซ็ตร้านกาแฟบิวท์อินลง Facebook',
    description: 'เขียนแคปชันให้ความรู้เรื่องวัสดุหินสังเคราะห์ที่ใช้ทำท็อปเคาน์เตอร์',
    assigneeId: 'm5', // เกรซ
    dueDate: getRelativeDate(0), // Today
    link: 'https://facebook.com/example-post',
    status: 'done',
    isUrgent: false,
  },
  {
    id: 't6',
    title: 'เช็กรายงาน Analytics ยอดวิวประจำสัปดาห์',
    description: 'สรุปยอดวิวและยอด Engagement ของทุกช่องทาง (TikTok, FB, IG) ส่งให้ทีมในช่วงบ่าย',
    assigneeId: currentUserId,
    dueDate: getRelativeDate(2), // In 2 days
    status: 'todo',
    isUrgent: false,
  },
];

export const sampleContents: Content[] = [
  {
    id: 'c1',
    title: 'คลิปรีวิวโซฟาปรับนอนไฟฟ้า (TikTok)',
    platform: 'TikTok',
    postDate: getRelativeDate(0), // Today
    status: 'scheduled',
    link: 'https://tiktok.com/@example/video/1',
  },
  {
    id: 'c2',
    title: 'โพสต์ภาพโซนแต่งบ้าน Cozy Living (Instagram)',
    platform: 'Instagram',
    postDate: getRelativeDate(0), // Today
    status: 'draft',
  },
  {
    id: 'c3',
    title: 'แบนเนอร์โปร Mid-Year Sale ลด 50% (Facebook)',
    platform: 'Facebook',
    postDate: getRelativeDate(1), // Tomorrow
    status: 'draft',
  },
  {
    id: 'c4',
    title: 'วิดีโอแต่งห้องสไตล์เกาหลีงบ 5,000 บาท (YouTube)',
    platform: 'YouTube',
    postDate: getRelativeDate(-1), // Yesterday
    status: 'posted',
    link: 'https://youtube.com/watch?v=example',
  },
  {
    id: 'c5',
    title: 'ไอเดียก่อน-หลัง จัดโต๊ะทำงาน Work From Home (Facebook)',
    platform: 'Facebook',
    postDate: getRelativeDate(2), // In 2 days
    status: 'scheduled',
  },
];

export const sampleIdeas: Idea[] = [
  {
    id: 'i1',
    title: 'คลิปสั้นทริคจัดห้องนั่งเล่นแคบให้ดูกว้างขึ้น',
    category: 'ทริคแต่งบ้าน',
    description: 'ใช้เทคนิคกระจกสะท้อนเงาและเลือกใช้เฟอร์นิเจอร์สีสว่าง เน้นตอบโจทย์กลุ่มเด็กหอหรือคอนโด',
    creatorName: 'เอ็มมี่',
    votes: 12,
  },
  {
    id: 'i2',
    title: 'พาทัวร์โกดังคัดเกรดโซฟานำเข้าญี่ปุ่น',
    category: 'เบื้องหลังโชว์รูม',
    description: 'ถ่ายแนว Vlog สนุกๆ นำเสนอกระบวนการเช็กคุณภาพก่อนส่งมอบให้ลูกค้า เพื่อเพิ่มความน่าเชื่อถือ',
    creatorName: 'บอส',
    votes: 8,
  },
  {
    id: 'i3',
    title: 'ก่อนและหลังจัดห้องเก็บของสุดรกให้กลายเป็นสตูดิโอถ่ายรูป',
    category: 'ก่อนและหลังจัดห้อง',
    description: 'จัดระเบียบครั้งใหญ่และแต่งใหม่สไตล์สแกนดิเนเวียน ใช้เวลาทำ 1 วัน ถ่ายแบบ Time-lapse',
    creatorName: 'นลิน',
    votes: 15,
  },
  {
    id: 'i4',
    title: 'รีวิวโซฟาผ้ากันน้ำกันรอยขีดข่วนสัตว์เลี้ยง (Pet-Friendly Sofa)',
    category: 'รีวิวเฟอร์นิเจอร์',
    description: 'ใช้กรงเล็บน้องแมวลองข่วนและเทน้ำลงไปให้ดูแบบสดๆ ตอบโจทย์คนรักสัตว์เลี้ยง',
    creatorName: 'เกรซ',
    votes: 21,
  },
];

export const sampleActivities: Activity[] = [
  {
    id: 'a1',
    text: 'เอ็มมี่ ย้ายสถานะงาน "ตัดต่อคลิปพาทัวร์โชว์รูม" ไปที่ Review',
    timestamp: new Date('2026-06-24T18:30:00-07:00').toISOString(),
    type: 'task',
  },
  {
    id: 'a2',
    text: 'เกรซ อัปเดตงาน "โพสต์รูปเซ็ตร้านกาแฟบิวท์อิน" เป็น Done แล้ว',
    timestamp: new Date('2026-06-24T17:15:00-07:00').toISOString(),
    type: 'task',
  },
  {
    id: 'a3',
    text: 'บอส เพิ่มไอเดียใหม่ "รีวิวโซฟาผ้ากันน้ำกันรอยขีดข่วนสัตว์เลี้ยง"',
    timestamp: new Date('2026-06-24T15:45:00-07:00').toISOString(),
    type: 'idea',
  },
  {
    id: 'a4',
    text: 'นลิน ลงตารางโพสต์คอนเทนต์ "คลิปรีวิวโซฟาปรับนอนไฟฟ้า (TikTok)" วันนี้',
    timestamp: new Date('2026-06-24T14:20:00-07:00').toISOString(),
    type: 'content',
  },
];
