
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Edit({ website }) {
    const { data, setData, put, processing, errors } = useForm({
        name: website.name || '',
        url: website.url || '',
        admin_url: website.admin_url || '',
        status: website.status || 'active',
    });

const submit = (e) => {
    e.preventDefault();

    // Confirm only when changing the status to Suspended
    if (
        data.status === 'suspended' &&
        website.status !== 'suspended'
    ) {
        const confirmed = window.confirm(
            'Are you sure you want to suspend this website?\n\n' +
            'The website will be marked as suspended. You can reactivate it later.'
        );

        if (!confirmed) {
            return;
        }
    }

    put(route('websites.update', website.id));
};

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold">
                    Edit WordPress Website
                </h2>
            }
        >
            <Head title="Edit Website" />

            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <div className="bg-white p-6 shadow sm:rounded-lg">

                        <form onSubmit={submit}>

                            {/* Website Name */}
                            <div className="mb-4">
                                <label className="block font-medium">
                                    Website Name
                                </label>

                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    className="mt-2 w-full rounded border p-2"
                                />

                                {errors.name && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            {/* Website URL */}
                            <div className="mb-4">
                                <label className="block font-medium">
                                    Website URL
                                </label>

                                <input
                                    type="url"
                                    value={data.url}
                                    onChange={(e) =>
                                        setData('url', e.target.value)
                                    }
                                    className="mt-2 w-full rounded border p-2"
                                />

                                {errors.url && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.url}
                                    </p>
                                )}
                            </div>

                            {/* WordPress Admin URL */}
                            <div className="mb-4">
                                <label className="block font-medium">
                                    WordPress Admin URL
                                </label>

                                <input
                                    type="url"
                                    value={data.admin_url}
                                    onChange={(e) =>
                                        setData('admin_url', e.target.value)
                                    }
                                    className="mt-2 w-full rounded border p-2"
                                />

                                {errors.admin_url && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.admin_url}
                                    </p>
                                )}
                            </div>

                            {/* Website Status */}
                            <div className="mb-6">
                                <label className="block font-medium">
                                    Website Status
                                </label>

                                <select
                                    value={data.status}
                                    onChange={(e) =>
                                        setData('status', e.target.value)
                                    }
                                    className="mt-2 w-full rounded border p-2"
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                    <option value="suspended">Suspended</option>
                                </select>

                                {errors.status && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.status}
                                    </p>
                                )}

                                <p className="mt-1 text-sm text-gray-500">
                                    Choose whether this website is active,
                                    temporarily inactive, or suspended.
                                </p>
                            </div>

                            {/* Buttons */}
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
                                >
                                    {processing
                                        ? 'Updating...'
                                        : 'Update Website'}
                                </button>

                                <Link
                                    href={route('websites.index')}
                                    className="rounded bg-gray-200 px-4 py-2 text-gray-700"
                                >
                                    Cancel
                                </Link>
                            </div>

                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
