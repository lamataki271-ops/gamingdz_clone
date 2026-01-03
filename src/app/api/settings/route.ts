import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
    try {
        // Use Raw Query to bypass stale Prisma Client types until restart
        const result = await prisma.$queryRaw<any[]>`SELECT * FROM Settings WHERE id = 1`;
        const settings = result[0];

        if (!settings) {
            // Fallback default
            return NextResponse.json({
                siteName: "GamingDZ",
                currency: "DA"
            });
        }

        return NextResponse.json(settings);
    } catch (error) {
        console.error('Settings GET Error:', error);
        return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // 1. Ensure minimal record exists (ID 1)
        await prisma.settings.upsert({
            where: { id: 1 },
            update: {},
            create: { id: 1, siteName: "GamingDZ" }
        });

        // 2. Prepare values for Raw SQL
        // SQLite uses 1/0 for booleans.
        const siteName = body.siteName || '';
        const logo = body.logo || '';
        const logoWidth = parseInt(String(body.logoWidth || 40));
        const logoHeight = parseInt(String(body.logoHeight || 40));
        const logoType = body.logoType || 'image';
        const logoSvg = body.logoSvg || '';
        const siteDescription = body.siteDescription || '';
        const heroTitle = body.heroTitle || '';
        const heroSubtitle = body.heroSubtitle || '';
        const heroImage = body.heroImage || '';
        const currency = body.currency || 'DA';
        const shippingFee = parseInt(String(body.shippingFee || 0));
        let contactEmail = body.contactEmail || '';
        let contactPhone = body.contactPhone || '';
        let address = body.address || '';

        // Socials
        const facebookUrl = body.facebookUrl || '';
        const instagramUrl = body.instagramUrl || '';
        const twitterUrl = body.twitterUrl || '';
        const tiktokUrl = body.tiktokUrl || '';
        const youtubeUrl = body.youtubeUrl || '';

        // SEO
        const metaTitle = body.metaTitle || '';
        const metaDescription = body.metaDescription || '';

        // Store
        const taxRate = parseFloat(String(body.taxRate || 0));
        const freeShippingThreshold = body.freeShippingThreshold ? parseFloat(String(body.freeShippingThreshold)) : null;
        const maintenanceMode = body.maintenanceMode ? 1 : 0;

        // JSON Fields
        const banners = body.banners || '[]';
        const featuredCategories = body.featuredCategories || '[]';
        const contactPhones = body.contactPhones || '[]';
        const contactEmails = body.contactEmails || '[]';
        const addressLines = body.addressLines || '[]';
        const openingHours = body.openingHours || '[]';
        const mapUrl = body.mapUrl || '';
        const promoBanners = body.promoBanners || '[]';

        // SYNC LEGACY FIELDS
        try {
            const parsedPhones = JSON.parse(contactPhones);
            if (Array.isArray(parsedPhones)) contactPhone = parsedPhones.length > 0 ? parsedPhones[0] : '';
        } catch { }
        try {
            const parsedEmails = JSON.parse(contactEmails);
            if (Array.isArray(parsedEmails)) contactEmail = parsedEmails.length > 0 ? parsedEmails[0] : '';
        } catch { }
        try {
            const parsedAddresses = JSON.parse(addressLines);
            if (Array.isArray(parsedAddresses)) address = parsedAddresses.length > 0 ? parsedAddresses[0] : '';
        } catch { }

        // 3. Execute Massive Update via Raw SQL
        // This bypasses Prisma Client validation errors for fields that might be missing in the generated client.
        await prisma.$executeRawUnsafe(`
            UPDATE Settings SET
                siteName = ?, logo = ?, logoWidth = ?, logoHeight = ?, logoType = ?, logoSvg = ?,
                siteDescription = ?, heroTitle = ?, heroSubtitle = ?, heroImage = ?,
                currency = ?, shippingFee = ?, contactEmail = ?, contactPhone = ?, address = ?,
                facebookUrl = ?, instagramUrl = ?, twitterUrl = ?, tiktokUrl = ?, youtubeUrl = ?,
                metaTitle = ?, metaDescription = ?,
                taxRate = ?, freeShippingThreshold = ?, maintenanceMode = ?,
                banners = ?, featuredCategories = ?,
                contactPhones = ?, contactEmails = ?, addressLines = ?, openingHours = ?, mapUrl = ?,
                promoBanners = ?
            WHERE id = 1
        `,
            siteName, logo, logoWidth, logoHeight, logoType, logoSvg,
            siteDescription, heroTitle, heroSubtitle, heroImage,
            currency, shippingFee, contactEmail, contactPhone, address,
            facebookUrl, instagramUrl, twitterUrl, tiktokUrl, youtubeUrl,
            metaTitle, metaDescription,
            taxRate, freeShippingThreshold, maintenanceMode,
            banners, featuredCategories,
            contactPhones, contactEmails, addressLines, openingHours, mapUrl,
            promoBanners
        );

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Settings Update Error:', error);
        return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
    }
}
