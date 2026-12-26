import prisma from "../../utils/prisma";

export default defineEventHandler(async () => {
    const posts = await prisma.blogPost.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true },
    });

    return posts.map((post) => ({
        loc: `/blog/${post.slug}`,
        lastmod: post.updatedAt,
    }));
});
