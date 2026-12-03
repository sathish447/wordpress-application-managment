
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Index({ websites, organization }) {
    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-xl font-semibold">
                        WordPress Websites
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Organization: {organization.name}
                    </p>
                </div>
            }
        >
            <Head title="WordPress Websites" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">

                    {/* Header */}
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-semibold">
                                Website Inventory
                            </h3>

                            <p className="text-sm text-gray-500">
                                Manage your organization's WordPress websites.
                            </p>
                        </div>

                        <Link
                            href={route('websites.create')}
                            className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
                        >
                            + Add Website
                        </Link>
                    </div>

                    {/* Website List */}
                    {websites.length === 0 ? (
                        <div className="rounded-lg bg-white p-8 text-center shadow">
                            <h3 className="text-lg font-semibold">
                                No websites found
                            </h3>

                            <p className="mt-2 text-gray-500">
                                Add your first WordPress website to get started.
                            </p>

                            <Link
                                href={route('websites.create')}
                                className="mt-4 inline-block rounded bg-indigo-600 px-4 py-2 text-white"
                            >
                                Add Your First Website
                            </Link>
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-lg bg-white shadow">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                                Website
                                            </th>

                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                                URL
                                            </th>

                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                                Status
                                            </th>

                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                                Connection
                                            </th>

                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                                Created
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-200">
                                        {websites.map((website) => (
                                            <tr key={website.id}>
                                                <td className="px-6 py-4 font-medium text-gray-900">
                                                    {website.name}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <a
                                                        href={website.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-indigo-600 hover:underline"
                                                    >
                                                        {website.url}
                                                    </a>
                                                </td>

                                                <td className="px-6 py-4">
                                                    {website.status}
                                                </td>

                                                <td className="px-6 py-4">
                                                    {website.connection_status}
                                                </td>

                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {new Date(
                                                        website.created_at
                                                    ).toLocaleDateString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
