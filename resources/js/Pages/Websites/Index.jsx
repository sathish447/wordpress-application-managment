
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ websites, organization }) {

    const deleteWebsite = (websiteId) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this website? This action cannot be undone.'
        );

        if (!confirmed) {
            return;
        }

        router.delete(route('websites.destroy', websiteId));
    };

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

                    {/* Page Header */}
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
                                className="mt-4 inline-block rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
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

                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-200">

                                        {websites.map((website) => (

                                            <tr key={website.id}>

                                             <td className="px-6 py-4 font-medium">
                                                <Link
                                                    href={route('websites.show', website.id)}
                                                    className="text-indigo-600 hover:underline"
                                                >
                                                    {website.name}
                                                </Link>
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
                                                    <span className="rounded bg-green-100 px-2 py-1 text-xs text-green-700">
                                                        {website.status}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="rounded bg-yellow-100 px-2 py-1 text-xs text-yellow-700">
                                                        {website.connection_status}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {new Date(
                                                        website.created_at
                                                    ).toLocaleDateString()}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">

                                                        <Link
                                                            href={route(
                                                                'websites.edit',
                                                                website.id
                                                            )}
                                                            className="text-indigo-600 hover:underline"
                                                        >
                                                            Edit
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                deleteWebsite(
                                                                    website.id
                                                                )
                                                            }
                                                            className="text-red-600 hover:underline"
                                                        >
                                                            Delete
                                                        </button>

                                                    </div>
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
