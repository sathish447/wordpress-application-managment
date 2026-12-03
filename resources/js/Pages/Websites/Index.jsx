
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ websites, organization, filters = {} }) {

    const [search, setSearch] = useState(filters.search || '');

    // Search websites
    const submitSearch = (e) => {
        e.preventDefault();

        router.get(
            route('websites.index'),
            { search },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    // Clear search
    const clearSearch = () => {
        setSearch('');

        router.get(route('websites.index'), {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Delete website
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
                    <div className="mb-6">

                        <div className="flex items-center justify-between">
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

                        {/* Search Form */}
                        <form
                            onSubmit={submitSearch}
                            className="mt-4 flex flex-wrap gap-2"
                        >
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by website name or URL..."
                                className="w-full max-w-md rounded border-gray-300 shadow-sm"
                            />

                            <button
                                type="submit"
                                className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
                            >
                                Search
                            </button>

                            <button
                                type="button"
                                onClick={clearSearch}
                                className="rounded bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300"
                            >
                                Clear
                            </button>
                        </form>

                    </div>

                    {/* Website List */}
                    {websites.data.length === 0 ? (

                        <div className="rounded-lg bg-white p-8 text-center shadow">
                            <h3 className="text-lg font-semibold">
                                {filters.search
                                    ? 'No matching websites found'
                                    : 'No websites found'}
                            </h3>

                            <p className="mt-2 text-gray-500">
                                {filters.search
                                    ? 'Try another search term or clear your search.'
                                    : 'Add your first WordPress website to get started.'}
                            </p>

                            {filters.search ? (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    className="mt-4 rounded bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300"
                                >
                                    Clear Search
                                </button>
                            ) : (
                                <Link
                                    href={route('websites.create')}
                                    className="mt-4 inline-block rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
                                >
                                    Add Your First Website
                                </Link>
                            )}
                        </div>

                    ) : (

                        <>
                            {/* Website Table */}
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

                                            {websites.data.map((website) => (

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
                                                                href={route('websites.edit', website.id)}
                                                                className="text-indigo-600 hover:underline"
                                                            >
                                                                Edit
                                                            </Link>

                                                            <button
                                                                type="button"
                                                                onClick={() => deleteWebsite(website.id)}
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

                            {/* Pagination Information */}
                            <div className="mt-4 flex flex-col items-center justify-between gap-4 sm:flex-row">

                                <p className="text-sm text-gray-600">
                                    Showing {websites.from} to {websites.to} of {websites.total} websites
                                </p>

                                {/* Pagination Links */}
                                <div className="flex flex-wrap justify-center gap-1">

                                    {websites.links.map((link, index) => (

                                        <Link
                                            key={index}
                                            href={link.url || '#'}
                                            preserveScroll
                                            onClick={(e) => {
                                                if (!link.url) {
                                                    e.preventDefault();
                                                }
                                            }}
                                            className={`rounded border px-3 py-2 text-sm ${
                                                link.active
                                                    ? 'border-indigo-600 bg-indigo-600 text-white'
                                                    : link.url
                                                        ? 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
                                                        : 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400'
                                            }`}
                                        >
                                            {link.label
                                                .replace('&laquo;', '«')
                                                .replace('&raquo;', '»')}
                                        </Link>

                                    ))}

                                </div>

                            </div>
                        </>
                    )}

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
