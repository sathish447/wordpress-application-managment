
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        url: '',
        admin_url: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('websites.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold">
                    Add WordPress Website
                </h2>
            }
        >
            <Head title="Add WordPress Website" />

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
                                    placeholder="Example: Company Website"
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
                                    placeholder="https://example.com"
                                />

                                {errors.url && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.url}
                                    </p>
                                )}
                            </div>

                            {/* Admin URL */}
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
                                    placeholder="https://example.com/wp-admin"
                                />

                                {errors.admin_url && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.admin_url}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
                            >
                                {processing ? 'Saving...' : 'Save Website'}
                            </button>

                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
