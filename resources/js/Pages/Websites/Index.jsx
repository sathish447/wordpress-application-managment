
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ auth, websites, organization, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');

    // Search websites
    const handleSearch = (e) => {
        e.preventDefault();

        router.get(
            route('websites.index'),
            {
                search,
                status,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    // Filter websites by status
    const handleStatusFilter = (selectedStatus) => {
        setStatus(selectedStatus);

        router.get(
            route('websites.index'),
            {
                search,
                status: selectedStatus,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    // Clear search and status filters
    const clearFilters = () => {
        setSearch('');
        setStatus('');

        router.get(
            route('websites.index'),
            {},
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    // Delete website
    const deleteWebsite = (websiteId) => {
        if (confirm('Are you sure you want to delete this website?')) {
            router.delete(route('websites.destroy', websiteId), {
                preserveScroll: true,
            });
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Websites
                </h2>
            }
        >
            <Head title="Websites" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">

                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">

                            {/* Page Header */}
                            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div>
                                    <h3 className="text-lg font-semibold">
                                        Website Management
                                    </h3>

                                    <p className="mt-1 text-sm text-gray-600">
                                        Organization: {organization.name}
                                    </p>
                                </div>

                                <Link
                                    href={route('websites.create')}
                                    className="rounded-md bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-indigo-700"
                                >
                                    Add Website
                                </Link>
                            </div>

                            {/* Search and Status Filters */}
                            <form
                                onSubmit={handleSearch}
                                className="mb-6 flex flex-col gap-3 sm:flex-row"
                            >
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by name or URL..."
                                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:max-w-md"
                                />

                                <select
                                    value={status}
                                    onChange={(e) =>
                                        handleStatusFilter(e.target.value)
                                    }
                                    className="rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="">All Websites</option>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                    <option value="suspended">Suspended</option>
                                </select>

                                <button
                                    type="submit"
                                    className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                                >
                                    Search
                                </button>

                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                                >
                                    Clear
                                </button>
                            </form>

                            {/* Website Table */}
                            {websites.data.length === 0 ? (
                                <div className="rounded-md border border-gray-200 py-10 text-center">
                                    <p className="text-gray-600">
                                        {search || status
                                            ? 'No websites found matching your filters.'
                                            : 'No websites registered yet.'}
                                    </p>

                                    {!search && !status && (
                                        <Link
                                            href={route('websites.create')}
                                            className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                                        >
                                            Add your first website
                                        </Link>
                                    )}
                                </div>
                            ) : (
                                <>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                        Name
                                                    </th>

                                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                        Website URL
                                                    </th>

                                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                        Status
                                                    </th>

                                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                        Connection
                                                    </th>

                                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>

                                            <tbody className="divide-y divide-gray-200 bg-white">
                                                {websites.data.map((website) => (
                                                    <tr key={website.id}>
                                                        <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-gray-900">
                                                            {website.name}
                                                        </td>

                                                        <td className="px-4 py-4 text-sm text-gray-600">
                                                            <a
                                                                href={website.url}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-indigo-600 hover:underline"
                                                            >
                                                                {website.url}
                                                            </a>
                                                        </td>

                                                        {/* Website Status Badge */}
                                                        <td className="whitespace-nowrap px-4 py-4">
                                                            <span
                                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                                    website.status === 'active'
                                                                        ? 'bg-green-100 text-green-800'
                                                                        : website.status === 'inactive'
                                                                            ? 'bg-gray-100 text-gray-800'
                                                                            : website.status === 'suspended'
                                                                                ? 'bg-red-100 text-red-800'
                                                                                : 'bg-yellow-100 text-yellow-800'
                                                                }`}
                                                            >
                                                                {website.status.charAt(0).toUpperCase() +
                                                                    website.status.slice(1)}
                                                            </span>
                                                        </td>

                                                        <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-600">
                                                            {website.connection_status}
                                                        </td>

                                                        {/* Actions */}
                                                        <td className="whitespace-nowrap px-4 py-4 text-sm">
                                                            <div className="flex items-center gap-3">
                                                                <Link
                                                                    href={route('websites.show', website.id)}
                                                                    className="text-blue-600 hover:text-blue-800"
                                                                >
                                                                    View
                                                                </Link>

                                                                <Link
                                                                    href={route('websites.edit', website.id)}
                                                                    className="text-indigo-600 hover:text-indigo-800"
                                                                >
                                                                    Edit
                                                                </Link>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => deleteWebsite(website.id)}
                                                                    className="text-red-600 hover:text-red-800"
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

                                    {/* Pagination */}
                                    <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
                                        <p className="text-sm text-gray-600">
                                            Showing {websites.from} to {websites.to} of {websites.total} websites
                                        </p>

                                        <div className="flex flex-wrap gap-1">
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
                                                    className={`rounded-md border px-3 py-2 text-sm ${
                                                        link.active
                                                            ? 'border-indigo-600 bg-indigo-600 text-white'
                                                            : link.url
                                                                ? 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
                                                                : 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400'
                                                    }`}
                                                >
                                                    <span
                                                        dangerouslySetInnerHTML={{
                                                            __html: link.label,
                                                        }}
                                                    />
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}

                        </div>
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
