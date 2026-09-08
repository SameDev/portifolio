import prisma from "../../../utils/prisma";
import { requireAuth } from "../../../utils/auth";
import { getRouterParam } from "h3";

export default defineEventHandler(async (event) => {
  await requireAuth(event);

  const id = getRouterParam(event, "id");

  if (!id) {
    throw createError({
      statusCode: 400,
      message: "ID não fornecido",
    });
  }

  const post = await prisma.blogPost.findUnique({
    where: { id },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!post) {
    throw createError({
      statusCode: 404,
      message: "Post não encontrado",
    });
  }

  return { success: true, post };
});
