import prisma from "../../utils/prisma";
import { extractToken, verifyToken } from "../../utils/auth";
import { getQuery } from "h3";

export default defineEventHandler(async (event) => {
  try {
    const token = extractToken(event);
    const user = token ? verifyToken(token) : null;
    const isAdmin = !!user;

    const query = getQuery(event);
    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 10;
    const tag = query.tag as string | undefined;
    const category = query.category as string | undefined;
    const search = query.search as string | undefined;
    const year = query.year ? parseInt(query.year as string) : undefined;
    const month = query.month ? parseInt(query.month as string) : undefined;
    const day = query.day ? parseInt(query.day as string) : undefined;
    const publishedFilter = query.published as string | undefined;

    const skip = (page - 1) * limit;

    const where: any = {};

    if (isAdmin) {
      if (publishedFilter !== undefined) {
        where.published = publishedFilter === "true";
      }
    } else {
      where.published = true;
    }

    if (tag) {
      where.tags = {
        has: tag,
      };
    }

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { content: { contains: search, mode: "insensitive" } },
        { excerpt: { contains: search, mode: "insensitive" } },
      ];
    }

    if (year) {
      let startDate: Date;
      let endDate: Date;

      if (month) {
        if (day) {
          startDate = new Date(year, month - 1, day);
          endDate = new Date(year, month - 1, day + 1);
        } else {
          startDate = new Date(year, month - 1, 1);
          endDate = new Date(year, month, 1);
        }
      } else {
        startDate = new Date(year, 0, 1);
        endDate = new Date(year + 1, 0, 1);
      }

      where.publishedAt = {
        gte: startDate,
        lt: endDate,
      };
    }

    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          publishedAt: "desc",
        },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          content: true,
          coverImage: true,
          published: true,
          publishedAt: true,
          tags: true,
          category: true,
          createdAt: true,
          updatedAt: true,
          author: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.blogPost.count({ where }),
    ]);

    return {
      success: true,
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error: any) {
    console.error(error);
    throw createError({
      statusCode: 500,
      message: "Erro ao buscar posts",
    });
  }
});
