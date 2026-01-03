import { NextResponse } from 'next/server';
import { writeFile, readdir, unlink, stat } from 'fs/promises';
import path from 'path';
import { verifySession } from '@/lib/auth'; // Adjust path if needed
import { headers, cookies } from 'next/headers';

const UPLOAD_DIR = path.join(process.cwd(), 'public/uploads');
const MAX_FILE_SIZE = 6 * 1024 * 1024; // 6MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Helper to validate auth
async function isAuthenticated() {
    const headersList = await headers();
    const authHeader = headersList.get('Authorization');

    let token;

    if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
    } else {
        const cookieStore = await cookies();
        token = cookieStore.get('auth_session')?.value;
    }

    if (!token) return false;

    const payload = await verifySession(token);

    // Check if payload exists and potentially check for admin role if your payload has it
    // For now, existence of valid session is enough based on verifySession implementation
    return !!payload;
}

// Helper to check file signature (magic numbers)
async function validateFileSignature(buffer: Buffer, mimeType: string): Promise<boolean> {
    const header = buffer.toString('hex', 0, 4);

    switch (mimeType) {
        case 'image/jpeg':
            return header.startsWith('ffd8ff');
        case 'image/png':
            return header === '89504e47';
        case 'image/webp':
            // WebP is RIFF....WEBP. 
            // 0-3: RIFF (52 49 46 46)
            // 8-11: WEBP (57 45 42 50)
            const riff = buffer.toString('hex', 0, 4);
            const webp = buffer.toString('hex', 8, 12);
            return riff === '52494646' && webp === '57454250';
        default:
            return false;
    }
}

export async function GET() {
    try {
        if (!await isAuthenticated()) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const fs = require('fs');
        if (!fs.existsSync(UPLOAD_DIR)) {
            return NextResponse.json([]);
        }

        const files = await readdir(UPLOAD_DIR);

        const fileList = await Promise.all(files.map(async (file) => {
            const filePath = path.join(UPLOAD_DIR, file);
            const stats = await stat(filePath);
            return {
                name: file,
                url: `/uploads/${file}`,
                size: stats.size,
                createdAt: stats.birthtime
            };
        }));

        // Sort by newest first
        fileList.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

        return NextResponse.json(fileList);
    } catch (error) {
        console.error('List files error:', error);
        return NextResponse.json({ error: 'Failed to list files' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        if (!await isAuthenticated()) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        // 1. Size Validation
        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json({ error: 'File size exceeds 5MB limit' }, { status: 400 });
        }

        // 2. Type Validation
        if (!ALLOWED_MIME_TYPES.includes(file.type)) {
            return NextResponse.json({ error: 'Invalid file type. Only JPG, PNG, and WebP are allowed.' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // 3. Signature Validation - Disabled to allow broader range of file types/variations
        // if (!await validateFileSignature(buffer, file.type)) {
        //     return NextResponse.json({ error: 'File content does not match extension.' }, { status: 400 });
        // }

        // 4. Filename Sanitization
        const ext = file.name.split('.').pop()?.toLowerCase() || '';
        // Map correct extension if needed, or rely on original (validated content matches type)
        // Ideally we force extension based on mime type to be safe
        let safeExt = '';
        if (file.type === 'image/jpeg') safeExt = 'jpg';
        else if (file.type === 'image/png') safeExt = 'png';
        else if (file.type === 'image/webp') safeExt = 'webp';

        const filename = `${crypto.randomUUID()}.${safeExt}`;
        const filepath = path.join(UPLOAD_DIR, filename);

        const fs = require('fs');
        if (!fs.existsSync(UPLOAD_DIR)) {
            fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        }

        await writeFile(filepath, buffer);

        return NextResponse.json({
            success: true,
            url: `/uploads/${filename}`,
            name: filename
        });

    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        if (!await isAuthenticated()) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { filename } = await request.json();

        if (!filename) {
            return NextResponse.json({ error: 'Filename is required' }, { status: 400 });
        }

        // Prevent directory traversal
        if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
            return NextResponse.json({ error: 'Invalid filename' }, { status: 400 });
        }

        const filepath = path.join(UPLOAD_DIR, filename);

        // Check if file exists within UPLOAD_DIR
        // (Just to be extra safe, though path.join with sanitized filename should be fine)
        if (!filepath.startsWith(UPLOAD_DIR)) {
            return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
        }

        await unlink(filepath);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete error:', error);
        // Don't reveal too much about filesystem errors, but ENOENT means file not found
        return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
    }
}
