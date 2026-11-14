import { fileResponse } from '../../lib/file-route';

export const dynamic = 'force-static';
export const GET = () => fileResponse('site.webmanifest');
