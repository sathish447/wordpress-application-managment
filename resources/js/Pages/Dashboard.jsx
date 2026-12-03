
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Dashboard({
    organization,
    stats,
    recentWebsites,
    recentMonitoringLogs = [],
}) {
    const statCards = [
        { title: 'Total Websites', value: stats.total, color: 'bg-blue-50 text-blue-700' },
        { title: 'Active', value: stats.active, color: 'bg-green-50 text-green-700' },
        { title: 'Inactive', value: stats.inactive, color: 'bg-gray-100 text-gray-700' },
        { title: 'Suspended', value: stats.suspended, color: 'bg-red-50 text-red-700' },
        { title: 'Connected', value: stats.connected, color: 'bg-emerald-50 text-emerald-700' },
        { title: 'Disconnected', value: stats.disconnected, color: 'bg-orange-50 text-orange-700' },
        { title: 'Connection Errors', value: stats.connection_errors, color: 'bg-red-50 text-red-700' },
    ];

    const connectionColors = {
        connected: 'bg-green-100 text-green-700',
        disconnected: 'bg-orange-100 text-orange-700',
        error: 'bg-red-100 text-red-700',
        pending: 'bg-yellow-100 text-yellow-700',
    };

    const statusColors = {
        active: 'bg-green-100 text-green-700',
        inactive: 'bg-gray-100 text-gray-700',
        suspended: 'bg-red-100 text-red-700',
    };

    const formatDate = (date) => {
        return date ? new Date(date).toLocaleString() : 'Never';
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Dashboard
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-8 sm:px-6 lg:px-8">

                    {/* Organization heading */}

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            {organization.name}
                        </h1>

                        <p className="mt-1 text-sm text-gray-600">
                            WordPress Management Overview
                        </p>
                    </div>

                    {/* Statistics */}

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {statCards.map((card) => (
                            <div
                                key={card.title}
                                className="overflow-hidden rounded-lg bg-white p-6 shadow-sm"
                            >
                                <p className="text-sm font-medium text-gray-500">
                                    {card.title}
                                </p>

                                <p className="mt-3 text-3xl font-bold text-gray-900">
                                    {card.value}
                                </p>

                                <div className="mt-3">
                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${card.color}`}>
                                        {card.title}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Recently added websites */}

                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Recent Websites
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Recently registered websites in this organization
                                </p>
                            </div>

                            <Link
                                href={route('websites.index')}
                                className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                            >
                                View All
                            </Link>
                        </div>

                        {recentWebsites.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Website</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Connection</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Last Checked</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {recentWebsites.map((website) => (
                                            <tr key={website.id}>
                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-gray-900">
                                                        {website.name}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        {website.url}
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[website.status] || 'bg-gray-100 text-gray-700'}`}>
                                                        {website.status}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${connectionColors[website.connection_status] || 'bg-gray-100 text-gray-700'}`}>
                                                        {website.connection_status}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4 text-sm text-gray-600">
                                                    {formatDate(website.last_checked_at)}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <Link
                                                        href={route('websites.show', website.id)}
                                                        className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                                                    >
                                                        View
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="px-6 py-12 text-center">
                                <p className="text-gray-500">
                                    No websites registered yet.
                                </p>

                                <Link
                                    href={route('websites.create')}
                                    className="mt-4 inline-block rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                                >
                                    Add Your First Website
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Recent Monitoring Activity */}

                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <div className="border-b border-gray-200 px-6 py-4">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Recent Monitoring Activity
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Latest 10 connection checks across your organization
                            </p>
                        </div>

                        {recentMonitoringLogs.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Website</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">HTTP Status</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Response Time</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Checked At</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {recentMonitoringLogs.map((log) => (
                                            <tr key={log.id}>
                                                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                                                    {log.website_name}
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${connectionColors[log.status] || 'bg-gray-100 text-gray-700'}`}>
                                                        {log.status}
                                                    </span>
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                                                    {log.http_status ?? '-'}
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                                                    {log.response_time_ms !== null
                                                        ? `${log.response_time_ms} ms`
                                                        : '-'}
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                                                    {formatDate(log.checked_at)}
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <Link
                                                        href={route('websites.show', log.website_id)}
                                                        className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                                                    >
                                                        View Website
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="px-6 py-12 text-center">
                                <p className="text-gray-500">
                                    No monitoring activity available yet.
                                </p>
                            </div>
                        )}

                        <div className="border-t border-gray-200 px-6 py-3 text-sm text-gray-500">
                            Showing {recentMonitoringLogs.length} monitoring records
                        </div>
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
