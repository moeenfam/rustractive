import path from 'node:path';
import { readCourseFiles } from '../../scripts/course.js';
import { parseCourse } from '../../src/parse.js';

export const root = path.join(import.meta.dirname, '../..');
export const source = readCourseFiles(root);
export const course = parseCourse(source.files, source.sources, source.puzzles);
