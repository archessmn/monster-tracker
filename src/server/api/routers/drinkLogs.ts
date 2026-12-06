import z from "zod";

import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";

export const drinkLogsRouter = createTRPCRouter({
  list: protectedProcedure.query(async ({ ctx }) => {
    const drinkLogs = await ctx.db.drinkLog.findMany({
      orderBy: {
        datetime: "desc",
      },
      where: {
        user_id: ctx.session.user.id,
      },
    });
    return drinkLogs;
  }),

  create: protectedProcedure
    .input(
      z.object({
        barcode: z.string(),
        datetime: z.coerce.date(),
        location: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      let [latitude, longitude]: (number | undefined)[] = [
        undefined,
        undefined,
      ];

      if (input.location) {
        const parsedLocation = z
          .tuple([
            z.coerce.number().min(-90).max(90),
            z.coerce.number().min(-180).max(180),
          ])
          .safeParse(input.location.split(","));

        if (!parsedLocation.success) {
          return { ok: false, message: "Bad request, location" };
        }
        [latitude, longitude] = parsedLocation.data;
      }

      const logRes = await ctx.db.drinkLog.create({
        data: {
          barcode: input.barcode,
          datetime: input.datetime,
          latitude: latitude,
          longitude: longitude,
          user: { connect: { id: ctx.session.user.id } },
        },
      });

      return { ok: true, data: logRes };
    }),
});
