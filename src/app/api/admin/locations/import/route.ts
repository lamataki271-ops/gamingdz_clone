import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const rawData = body.wilayas || body.data || body;

        if (!Array.isArray(rawData)) {
            return NextResponse.json({ error: 'Invalid data format. Expected array.' }, { status: 400 });
        }

        // OPTIONAL: Clear existing data to fix the duplication mess the user just created
        // Since we are re-importing, it's safer to have a clean slate or we end up with 1500 wilayas.
        // We will do a full reset of locations.
        await prisma.$executeRaw`DELETE FROM Commune`;
        await prisma.$executeRaw`DELETE FROM Wilaya`;

        let addedCount = 0;
        let skippedCount = 0;

        for (const item of rawData) {
            // DETECT FORMAT
            // Format A: Flat Commune Row (id = commune_id, wilaya_code = wilaya_id)
            // Format B: Hierarchical Wilaya (id = wilaya_id, communes = [...])

            const isFlat = item.wilaya_code || item.commune_name || item.wilaya_name;

            if (isFlat) {
                // HANDLE FLAT FORMAT
                const wilayaId = parseInt(item.wilaya_code || item.wilaya_id);
                // "wilaya_code" is typically "01", "19", etc.

                // Try multiple name fields
                const wilayaName = item.wilaya_name_ascii || item.wilaya_name_en || item.wilaya_name;
                const wilayaArName = item.wilaya_name || item.wilaya_name_ar || null; // In the user snippet, "wilaya_name" is Arabic

                if (!wilayaId || isNaN(wilayaId)) {
                    console.warn('Skipping flat item with missing ID:', item);
                    skippedCount++;
                    continue;
                }

                // Upsert Wilaya
                // We use INSERT OR IGNORE to prevent Foreign Key violations.
                // 'REPLACE' deletes the row first, which breaks links to Communes inserted in previous iterations.
                await prisma.$executeRaw`
                    INSERT OR IGNORE INTO Wilaya (id, name, arName, active)
                    VALUES (${wilayaId}, ${wilayaName}, ${wilayaArName}, true)
                `;

                // If we want to support updates to the Wilaya name, we'd need a separate UPDATE query,
                // but for import, IGNORE is safer and faster.

                // 2. Insert Commune
                const communeName = item.commune_name_ascii || item.commune_name_en || item.name;
                const communeArName = item.commune_name || item.commune_name_ar || item.ar_name || null;
                const postCode = item.post_code || item.postCode || null;

                if (communeName) {
                    await prisma.$executeRaw`
                        INSERT INTO Commune (name, arName, postCode, wilayaId)
                        VALUES (${communeName}, ${communeArName}, ${postCode}, ${wilayaId})
                    `;
                }
                addedCount++;

            } else {
                // HANDLE HIERARCHICAL FORMAT (Old method)
                // This block runs ONLY if it is clearly NOT the flat format
                const id = parseInt(item.id);
                if (isNaN(id)) continue;

                const name = item.name;
                await prisma.$executeRaw`
                    INSERT OR IGNORE INTO Wilaya (id, name, arName, active)
                    VALUES (${id}, ${name}, ${item.ar_name || item.arName}, true)
                `;

                if (item.communes && Array.isArray(item.communes)) {
                    for (const c of item.communes) {
                        await prisma.$executeRaw`
                            INSERT INTO Commune (name, arName, postCode, wilayaId)
                            VALUES (${c.name}, ${c.ar_name || c.arName}, ${c.post_code}, ${id})
                        `;
                    }
                }
                addedCount++;
            }
        }

        // Fetch final counts for verification
        // Note: $queryRaw returning BigInt might need serialization handling or just use cast
        const wCount = await prisma.$queryRaw<any[]>`SELECT COUNT(*) as c FROM Wilaya`;
        const cCount = await prisma.$queryRaw<any[]>`SELECT COUNT(*) as c FROM Commune`;

        // Handle BigInt serialization if needed by converting to string or number
        const finalWilayas = Number(wCount[0].c);
        const finalCommunes = Number(cCount[0].c);

        return NextResponse.json({
            success: true,
            count: addedCount,
            message: `Import Complete. Database now has: ${finalWilayas} Wilayas and ${finalCommunes} Communes.`
        });

    } catch (error) {
        console.error('Import global error:', error);
        return NextResponse.json({ error: 'Import failed: ' + (error as Error).message }, { status: 500 });
    }
}
