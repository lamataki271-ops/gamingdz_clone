import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const range = searchParams.get('range') || '7d';
        const fromParam = searchParams.get('from');
        const toParam = searchParams.get('to');

        let startDate = new Date();
        let endDate = new Date(); // Defaults to now

        // Set time to end of day for endDate to include all of today
        endDate.setHours(23, 59, 59, 999);

        // Calculate Start/End Dates
        if (range === 'custom' && fromParam && toParam) {
            startDate = new Date(fromParam);
            startDate.setHours(0, 0, 0, 0);
            endDate = new Date(toParam);
            endDate.setHours(23, 59, 59, 999);
        } else {
            // Ranges
            switch (range) {
                case 'today':
                    startDate.setHours(0, 0, 0, 0);
                    break;
                case 'yesterday':
                    startDate.setDate(startDate.getDate() - 1);
                    startDate.setHours(0, 0, 0, 0);
                    endDate.setDate(endDate.getDate() - 1);
                    endDate.setHours(23, 59, 59, 999);
                    break;
                case 'this_month':
                    startDate.setDate(1); // First day of current month
                    startDate.setHours(0, 0, 0, 0);
                    break;
                case 'last_month':
                    startDate.setMonth(startDate.getMonth() - 1);
                    startDate.setDate(1); // First day of last month
                    startDate.setHours(0, 0, 0, 0);

                    endDate.setMonth(endDate.getMonth()); // Current month...
                    endDate.setDate(0); // ...Day 0 gives last day of prev month
                    endDate.setHours(23, 59, 59, 999);
                    break;
                case '7d':
                    startDate.setDate(startDate.getDate() - 7);
                    break;
                case '15d':
                    startDate.setDate(startDate.getDate() - 15);
                    break;
                case '30d':
                    startDate.setDate(startDate.getDate() - 30);
                    break;
                case '90d':
                    startDate.setDate(startDate.getDate() - 90);
                    break;
                default:
                    startDate.setDate(startDate.getDate() - 7); // Default 7d
            }
        }

        const dateFilter = {
            createdAt: {
                gte: startDate,
                lte: endDate
            }
        };

        // 1. Key Metrics (Filtered)
        // Note: For total products and users, we usually don't filter by date unless asked "New users in period". 
        // Let's assume stats are for the PERIOD for orders/revenue, but maybe totals for others? 
        // Usually dashboard "Total Products" implies inventory total. "Total Orders" implies orders in period? 
        // Let's filter Orders and Revenue by date. Users and Products might be total system-wide.
        // HOWEVER, "Active Users" usually means recent. 
        // To be consistent with typical dashboard behavior: "Revenue" & "Orders" = Period. "Products" & "Users" = Total (or specific logic).
        // Let's filter Orders and Revenue by default.

        const totalProducts = await prisma.product.count();
        const totalUsers = await prisma.user.count();

        const orders = await prisma.order.findMany({
            where: dateFilter,
            include: { user: true }
        });

        const totalOrders = orders.length;
        const totalRevenue = orders.reduce((acc, order) => acc + order.total, 0);

        // 2. Recent Activity (Last 5 orders in this period)
        const recentOrders = await prisma.order.findMany({
            where: dateFilter,
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: { user: true }
        });

        const recentActivity = recentOrders.map(order => ({
            id: order.id,
            user: order.user?.email || 'Guest',
            amount: order.total,
            status: order.status,
            date: order.createdAt
        }));

        // 3. Sales Trend (Dynamic Grouping)
        // We will return data points within the start/end date.
        // For chart, we need to generate dates between startDate and endDate.

        const periodOrders = await prisma.order.findMany({
            where: dateFilter,
            select: {
                createdAt: true,
                total: true
            }
        });

        // Fetch VISITS for the period
        const periodVisits = await prisma.visit.findMany({
            where: dateFilter,
            select: { createdAt: true }
        });

        // 5. Calculate Trends (Current vs Previous Period)
        const duration = endDate.getTime() - startDate.getTime();
        const previousStartDate = new Date(startDate.getTime() - duration);
        const previousEndDate = new Date(startDate.getTime()); // Prev ends where Current starts

        const prevDateFilter = {
            createdAt: {
                gte: previousStartDate,
                lt: previousEndDate
            }
        };

        // Fetch Previous Period Data for Chart
        const prevPeriodOrders = await prisma.order.findMany({
            where: prevDateFilter,
            select: { createdAt: true, total: true }
        });

        const prevPeriodVisits = await prisma.visit.findMany({
            where: prevDateFilter,
            select: { createdAt: true }
        });

        const salesData = new Map<string, {
            revenue: number; orders: number; visits: number;
            prevRevenue: number; prevOrders: number; prevVisits: number;
        }>();

        // Calculate duration to decide between Daily vs Hourly
        const timeDiff = endDate.getTime() - startDate.getTime();
        const isSingleDay = timeDiff <= 87000000;

        if (isSingleDay) {
            // HOURLY BUCKETS
            for (let i = 0; i < 24; i++) {
                const hourLabel = `${i.toString().padStart(2, '0')}:00`;
                salesData.set(hourLabel, { revenue: 0, orders: 0, visits: 0, prevRevenue: 0, prevOrders: 0, prevVisits: 0 });
            }

            // Current Data
            periodOrders.forEach(order => {
                const d = new Date(order.createdAt);
                const hourLabel = `${d.getHours().toString().padStart(2, '0')}:00`;
                if (salesData.has(hourLabel)) {
                    const bucket = salesData.get(hourLabel)!;
                    bucket.revenue += order.total;
                    bucket.orders += 1;
                }
            });
            periodVisits.forEach(visit => {
                const d = new Date(visit.createdAt);
                const hourLabel = `${d.getHours().toString().padStart(2, '0')}:00`;
                if (salesData.has(hourLabel)) {
                    const bucket = salesData.get(hourLabel)!;
                    bucket.visits += 1;
                }
            });

            // Previous Data (Mapped to same hours)
            prevPeriodOrders.forEach(order => {
                const d = new Date(order.createdAt);
                const hourLabel = `${d.getHours().toString().padStart(2, '0')}:00`;
                if (salesData.has(hourLabel)) {
                    const bucket = salesData.get(hourLabel)!;
                    bucket.prevRevenue += order.total;
                    bucket.prevOrders += 1;
                }
            });
            prevPeriodVisits.forEach(visit => {
                const d = new Date(visit.createdAt);
                const hourLabel = `${d.getHours().toString().padStart(2, '0')}:00`;
                if (salesData.has(hourLabel)) {
                    const bucket = salesData.get(hourLabel)!;
                    bucket.prevVisits += 1;
                }
            });

        } else {
            // DAILY BUCKETS
            // We need to map [Start + i] to [PrevStart + i]
            const dateMap = new Map<string, string>(); // Maps PrevDateString -> CurrentDateString

            const currentIter = new Date(startDate);
            const prevIter = new Date(previousStartDate);

            while (currentIter <= endDate) {
                const dateStr = currentIter.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                const prevDateStr = prevIter.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

                salesData.set(dateStr, { revenue: 0, orders: 0, visits: 0, prevRevenue: 0, prevOrders: 0, prevVisits: 0 });
                dateMap.set(prevDateStr, dateStr);

                currentIter.setDate(currentIter.getDate() + 1);
                prevIter.setDate(prevIter.getDate() + 1);
            }

            // Current Data
            periodOrders.forEach(order => {
                const dateStr = new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                if (salesData.has(dateStr)) {
                    const bucket = salesData.get(dateStr)!;
                    bucket.revenue += order.total;
                    bucket.orders += 1;
                }
            });
            periodVisits.forEach(visit => {
                const dateStr = new Date(visit.createdAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                if (salesData.has(dateStr)) {
                    const bucket = salesData.get(dateStr)!;
                    bucket.visits += 1;
                }
            });

            // Previous Data
            prevPeriodOrders.forEach(order => {
                const prevDateStr = new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                const targetDateStr = dateMap.get(prevDateStr);
                if (targetDateStr && salesData.has(targetDateStr)) {
                    const bucket = salesData.get(targetDateStr)!;
                    bucket.prevRevenue += order.total;
                    bucket.prevOrders += 1;
                }
            });
            prevPeriodVisits.forEach(visit => {
                const prevDateStr = new Date(visit.createdAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                const targetDateStr = dateMap.get(prevDateStr);
                if (targetDateStr && salesData.has(targetDateStr)) {
                    const bucket = salesData.get(targetDateStr)!;
                    bucket.prevVisits += 1;
                }
            });
        }

        const chartData = Array.from(salesData.entries()).map(([name, bucket]) => {
            const conversion = bucket.visits > 0 ? (bucket.orders / bucket.visits) * 100 : 0;
            const prevConversion = bucket.prevVisits > 0 ? (bucket.prevOrders / bucket.prevVisits) * 100 : 0;

            return {
                name,
                revenue: bucket.revenue,
                orders: bucket.orders,
                visits: bucket.visits,
                conversion: parseFloat(conversion.toFixed(2)),
                prevRevenue: bucket.prevRevenue,
                prevOrders: bucket.prevOrders,
                prevVisits: bucket.prevVisits,
                prevConversion: parseFloat(prevConversion.toFixed(2))
            };
        });

        // 4. Low Stock (Unchanged)
        const lowStockProducts = await prisma.product.findMany({
            take: 5,
            where: { stock: { lt: 5 } }
        });

        const safeLowStock = lowStockProducts.map(p => ({
            id: Number(p.id),
            name: p.title,
            stock: p.stock
        }));

        const prevOrdersData = await prisma.order.findMany({
            where: prevDateFilter,
            select: { total: true }
        });


        const prevRevenue = prevOrdersData.reduce((acc, order) => acc + order.total, 0);
        const prevOrdersCount = prevOrdersData.length;

        // Active Users Trend (New Users in Period)
        // For current period
        const newUsersInPeriod = await prisma.user.count({ where: dateFilter });
        // For previous period
        const prevNewUsersInPeriod = await prisma.user.count({ where: prevDateFilter });

        // Products Trend (New Products in Period)
        const newProductsInPeriod = await prisma.product.count({ where: dateFilter as any });
        const prevNewProductsInPeriod = await prisma.product.count({ where: prevDateFilter as any });

        const calculateTrend = (current: number, previous: number) => {
            if (previous === 0) return current > 0 ? 100 : 0;
            return ((current - previous) / previous) * 100;
        };

        const revenueTrend = calculateTrend(totalRevenue, prevRevenue);
        const ordersTrend = calculateTrend(totalOrders, prevOrdersCount);
        const usersTrend = calculateTrend(newUsersInPeriod, prevNewUsersInPeriod);
        const productsTrend = calculateTrend(newProductsInPeriod, prevNewProductsInPeriod);

        return NextResponse.json({
            stats: {
                revenue: { value: totalRevenue, trend: revenueTrend },
                orders: { value: totalOrders, trend: ordersTrend },
                users: { value: newUsersInPeriod, trend: usersTrend, label: "New Customers" },
                products: { value: newProductsInPeriod, trend: productsTrend, label: "New Products" }
            },
            chartData,
            recentActivity,
            lowStock: safeLowStock
        });

    } catch (error) {
        console.error('Analytics Error:', error);
        return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
    }
}
