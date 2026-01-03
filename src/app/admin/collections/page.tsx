
import CategoryManager from "@/components/admin/CategoryManager";
import BrandManager from "@/components/admin/BrandManager";

export default function CollectionsPage() {
    return (
        <div className="p-8 pb-20">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Collections Management</h1>
                <p className="text-gray-500">Manage your product categories, subcategories, and brands.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2">
                    <CategoryManager />
                </div>
                <div>
                    <BrandManager />
                </div>
            </div>
        </div>
    );
}
