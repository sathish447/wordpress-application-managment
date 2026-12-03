
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Show({ website, organization, monitoringLogs = [] }) {
    const [checking, setChecking] = useState(false);

    const connectionStatusStyles = {
        pending: 'bg-yellow-100 text-yellow-700',
        connected: 'bg-green-100 text-green-700',
        disconnected: 'bg-red-100 text-red-700',
        error: 'bg-red-100 text-red-700',
    };

    const websiteStatusStyles = {
        active: 'bg-green-100 text-green-700',
        inactive: 'bg-gray-100 text-gray-700',
        suspended: 'bg-red-100 text-red-700',
    };

    const formatDate = (date) => {
        return date ? new Date(date).toLocaleString() : 'Never';
    };

    const handleConnectionCheck = () => {
        if (checking) return;

        setChecking(true);

        router.post(
            route('websites.check-connection', website.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setChecking(false),
            }
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-xl font-semibold">
                        Website Details
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Organization: {organization.name}
                    </p>
                </div>
            }
        >
            <Head title={`Website - ${website.name}`} />

            <div className="py-12">
                <div className="mx-auto max-w-6xl space-y-6 sm:px-6 lg:px-8">

                    {/* Website Details */}

                    <div className="rounded-lg bg-white p-6 shadow">

                        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                            <h3 className="text-lg font-semibold">
                                {website.name}
                            </h3>

                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={handleConnectionCheck}
                                    disabled={checking}
                                    className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {checking ? 'Checking...' : 'Check Connection'}
                                </button>

                                <Link
                                    href={route('websites.edit', website.id)}
                                    className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
                                >
                                    Edit Website
                                </Link>
                            </div>
                        </div>

                        <div className="space-y-5">

                            {/* Website Information */}

                            <div>
                                <p className="text-sm text-gray-500">Website Name</p>
                                <p className="font-medium">{website.name}</p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">Website URL</p>
                                <a
                                    href={website.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-indigo-600 hover:underline"
                                >
                                    {website.url}
                                </a>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">WordPress Admin URL</p>

                                {website.admin_url ? (
                                    <a
                                        href={website.admin_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-indigo-600 hover:underline"
                                    >
                                        {website.admin_url}
                                    </a>
                                ) : (
                                    <p>Not configured</p>
                                )}
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">Website Status</p>

                                <span className={`inline-block rounded px-2 py-1 text-sm ${
                                    websiteStatusStyles[website.status] ||
                                    'bg-gray-100 text-gray-700'
                                }`}>
                                    {website.status}
                                </span>
                            </div>

                            {/* Connection Information */}

                            <div className="border-t pt-5">
                                <h4 className="mb-4 text-base font-semibold">
                                    Connection Information
                                </h4>

                                <div className="space-y-5">

                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Connection Status
                                        </p>

                                        <span className={`inline-block rounded px-2 py-1 text-sm ${
                                            connectionStatusStyles[website.connection_status] ||
                                            'bg-gray-100 text-gray-700'
                                        }`}>
                                            {website.connection_status}
                                        </span>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Last Connection Check
                                        </p>
                                        <p>{formatDate(website.last_checked_at)}</p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Last Successful Connection
                                        </p>
                                        <p>{formatDate(website.last_connected_at)}</p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Last Connection Error
                                        </p>

                                        {website.last_connection_error ? (
                                            <p className="text-sm text-red-600">
                                                {website.last_connection_error}
                                            </p>
                                        ) : (
                                            <p className="text-sm text-gray-500">
                                                No connection errors
                                            </p>
                                        )}
                                    </div>

                                </div>
                            </div>

                            {/* Record Information */}

                            <div className="border-t pt-5">
                                <h4 className="mb-4 text-base font-semibold">
                                    Record Information
                                </h4>

                                <div className="space-y-5">
                                    <div>
                                        <p className="text-sm text-gray-500">Created Date</p>
                                        <p>{formatDate(website.created_at)}</p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">Last Updated</p>
                                        <p>{formatDate(website.updated_at)}</p>
                                    </div>
                                </div>
                            </div>

                        </div>

                        <div className="mt-8 border-t pt-5">
                            <Link
                                href={route('websites.index')}
                                className="rounded bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300"
                            >
                                Back to Websites
                            </Link>
                        </div>

                    </div>

                    {/* Monitoring History */}

                    <div className="overflow-hidden rounded-lg bg-white shadow">

                        <div className="border-b p-6">
                            <h3 className="text-lg font-semibold">
                                Monitoring History
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Latest 10 website connection checks
                            </p>
                        </div>

                        {monitoringLogs.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">

                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                                Checked At
                                            </th>

                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                                Status
                                            </th>

                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                                HTTP Status
                                            </th>

                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                                Response Time
                                            </th>

                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                                Error
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-200 bg-white">

                                        {monitoringLogs.map((log) => (
                                            <tr key={log.id}>

                                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                                                    {formatDate(log.checked_at)}
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <span className={`rounded px-2 py-1 text-xs font-medium ${
                                                        connectionStatusStyles[log.status] ||
                                                        'bg-gray-100 text-gray-700'
                                                    }`}>
                                                        {log.status}
                                                    </span>
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                                                    {log.http_status ?? '-'}
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                                                    {log.response_time_ms !== null
                                                        ? `${log.response_time_ms} ms`
                                                        : '-'}
                                                </td>

                                                <td className="min-w-48 px-6 py-4 text-sm text-red-600">
                                                    {log.error_message || '-'}
                                                </td>

                                            </tr>
                                        ))}

                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-8 text-center">
                                <p className="text-sm text-gray-500">
                                    No monitoring history available yet.
                                </p>
                            </div>
                        )}

                        <div className="border-t px-6 py-3 text-sm text-gray-500">
                            Showing {monitoringLogs.length} monitoring records
                        </div>

                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
