export interface AdminUser {
    id: string;
    name: string;
    email: string;
}

export interface AdminPost {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    content: string;
    coverImage: string | null;
    published: boolean;
    publishedAt: string | null;
    createdAt: string;
    updatedAt: string;
    tags: string[];
    category?: string | null;
    author: AdminUser;
}

export interface AdminPostPayload {
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    coverImage: string;
    category: string;
    published: boolean;
    tags: string[];
}

export const useAdmin = () => {
    const router = useRouter();

    const getToken = () =>
        import.meta.client ? localStorage.getItem("auth_token") : null;

    const authHeaders = () => {
        const token = getToken();
        return token ? { Authorization: `Bearer ${token}` } : {};
    };

    const signOut = () => {
        if (import.meta.client) {
            localStorage.removeItem("auth_token");
            localStorage.removeItem("user");
        }
        router.push("/admin/login");
    };

    const fetchUser = async (): Promise<AdminUser | null> => {
        if (!getToken()) {
            router.push("/admin/login");
            return null;
        }

        try {
            const response = await $fetch<{ success: boolean; user: AdminUser }>(
                "/api/auth/me",
                { headers: authHeaders() },
            );
            return response.user;
        } catch {
            signOut();
            return null;
        }
    };

    const slugify = (value: string) =>
        value
            .toLowerCase()
            .normalize("NFD")
            .replace(/[̀-ͯ]/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");

    const savePost = async (payload: AdminPostPayload, id?: string) => {
        if (id) {
            return $fetch(`/api/blog/${id}`, {
                method: "PUT",
                body: payload,
                headers: authHeaders(),
            });
        }
        return $fetch("/api/blog", {
            method: "POST",
            body: payload,
            headers: authHeaders(),
        });
    };

    const deletePost = (id: string) =>
        $fetch(`/api/blog/${id}`, {
            method: "DELETE",
            headers: authHeaders(),
        });

    const formatDate = (value: string | null) =>
        value
            ? new Date(value).toLocaleDateString("pt-BR", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
              })
            : "—";

    return {
        getToken,
        authHeaders,
        signOut,
        fetchUser,
        slugify,
        savePost,
        deletePost,
        formatDate,
    };
};
