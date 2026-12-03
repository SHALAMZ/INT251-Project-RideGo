import { data } from 'react-router';
import type { Notice } from '../types';

export const success = (message: string): Notice => ({ ok: true, message });

// Status 400: React Router keeps the current page data instead of reloading it after a failed action
export const failure = (message: string) => data<Notice>({ ok: false, message }, { status: 400 });

export const SERVER_ERROR = 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง';
