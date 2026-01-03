import { PrismaClient } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';
import { categories } from '../src/data/categories';

const prisma = new PrismaClient();
const SETTINGS_PATH = path.join(process.cwd(), 'src', 'data', 'settings.json');

function slugify(text: string) {
    return text.toString().toLowerCase()
        .replace(/\s+/g, '-')           // Replace spaces with -
        .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
        .replace(/\-\-+/g, '-')         // Replace multiple - with single -
        .replace(/^-+/, '')             // Trim - from start of text
        .replace(/-+$/, '');            // Trim - from end of text
}

async function main() {
    try {
        // 1. Migrate Settings
        console.log('Migrating settings...');
        const settingsData = await fs.readFile(SETTINGS_PATH, 'utf-8');
        const settingsJson = JSON.parse(settingsData);

        await prisma.settings.upsert({
            where: { id: 1 },
            update: {},
            create: {
                siteName: settingsJson.siteName,
                contactEmail: settingsJson.contactEmail,
                contactPhone: settingsJson.contactPhone,
            }
        });

        // 2. Migrate Categories
        console.log('Migrating categories...');
        for (const cat of categories) {
            const catSlug = slugify(cat.name);

            const createdCategory = await prisma.category.upsert({
                where: { slug: catSlug },
                update: {},
                create: {
                    name: cat.name,
                    slug: catSlug,
                }
            });

            for (const sub of cat.subcategories) {
                const subSlug = slugify(sub);
                // Check if exists to avoid duplicates if re-run
                const existingSub = await prisma.subcategory.findFirst({
                    where: {
                        slug: subSlug,
                        categoryId: createdCategory.id
                    }
                });

                if (!existingSub) {
                    await prisma.subcategory.create({
                        data: {
                            name: sub,
                            slug: subSlug,
                            categoryId: createdCategory.id
                        }
                    });
                }
            }
        }

        console.log('Migration of Settings & Categories completed.');

    } catch (e) {
        console.error('Migration failed:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
