
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';

export default function Index({
    organizations,
    activeOrganizationId,
}) {
    const { post, processing } = useForm({});

    const switchOrganization = (organizationId) => {
        post(route('organizations.switch', organizationId));
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold">
                    My Organizations
                </h2>
            }
        >
            <Head title="My Organizations" />

            <div className="py-12">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">

                    <div className="mb-6">
                        <a
                            href={route('organizations.create')}
                            className="rounded bg-indigo-600 px-4 py-2 text-white"
                        >
                            Create Organization
                        </a>
                    </div>

                    <div className="space-y-4">
                        {organizations.length === 0 && (
                            <div className="rounded bg-white p-6 shadow">
                                You don't belong to any organization yet.
                            </div>
                        )}

                        {organizations.map((organization) => {
                            const isActive =
                                Number(activeOrganizationId) ===
                                Number(organization.id);

                            return (
                                <div
                                    key={organization.id}
                                    className="flex items-center justify-between rounded bg-white p-6 shadow"
                                >
                                    <div>
                                        <h3 className="text-lg font-semibold">
                                            {organization.name}
                                        </h3>

                                        <p className="text-sm text-gray-500">
                                            Slug: {organization.slug}
                                        </p>

                                        <p className="text-sm text-gray-500">
                                            Role: {organization.role}
                                        </p>

                                        <p className="text-sm text-gray-500">
                                            Status: {organization.status}
                                        </p>
                                    </div>

                                    <div>
                                        {isActive ? (
                                            <span className="rounded bg-green-100 px-3 py-2 text-sm text-green-700">
                                                Active Organization
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    switchOrganization(
                                                        organization.id
                                                    )
                                                }
                                                disabled={processing}
                                                className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
                                            >
                                                Switch
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
