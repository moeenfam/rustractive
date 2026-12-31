import path from 'node:path';
import { loadCourse } from 'active-course-maker/build';

export const root = path.join(import.meta.dirname, '../..');
export const { settings, source, course } = await loadCourse(root);
