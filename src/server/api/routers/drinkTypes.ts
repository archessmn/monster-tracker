import z from "zod";

import { DrinkBrand, type DrinkType } from "@/db/generated/prisma/client";
import {
  adminProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "@/server/api/trpc";

export const drinkTypesRouter = createTRPCRouter({
  list: protectedProcedure.query(async ({ ctx }) => {
    const drinkTypes = await ctx.db.drinkType.findMany({
      orderBy: {
        name: "asc",
      },
    });
    return drinkTypes;
  }),

  listAdmin: adminProcedure.query(async ({ ctx }) => {
    const drinkTypes = await ctx.db.drinkType.findMany({
      orderBy: {
        name: "asc",
      },
      include: {
        brand: true,
      },
    });
    return drinkTypes;
  }),

  create: adminProcedure
    .input(
      z.object({
        name: z.string(),
        caffeine_100ml: z.number().min(0),
        total_ml: z.number().min(0),
        brand_id: z.cuid2(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.db.drinkType.create({
        data: {
          name: input.name,
          caffeine_100ml: input.caffeine_100ml,
          total_ml: input.total_ml,
          brand: { connect: { id: input.brand_id } },
        },
      });

      return {
        ok: true,
      };
    }),

  read: adminProcedure
    .input(z.object({ type_id: z.cuid2() }))
    .query(async ({ ctx, input }) => {
      const drinkType = await ctx.db.drinkType.findUnique({
        where: {
          id: input.type_id,
        },
        include: {
          barcodes: true,
          brand: true,
        },
      });

      return drinkType;
    }),

  getFromBarcode: protectedProcedure
    .input(z.object({ barcode: z.string() }))
    .query(async ({ ctx, input }) => {
      const drinkType = await ctx.db.drinkType.findFirst({
        where: {
          barcodes: {
            some: {
              barcode: input.barcode,
            },
          },
        },
        include: {
          brand: true,
        },
      });

      return drinkType;
    }),

  getAllDrunk: protectedProcedure.query(async ({ ctx }) => {
    const barcodes = await ctx.db.drinkLog.findMany({
      where: {
        user_id: ctx.session.user.id,
      },
    });

    const drinkTypesDrunk = await ctx.db.drinkType.findMany({
      where: {
        barcodes: {
          some: {
            barcode: {
              in: [...new Set(barcodes.map((v) => v.barcode))],
            },
          },
        },
      },
      include: {
        brand: true,
        barcodes: true,
      },
    });

    const timesDrunkMap = new Map<
      string,
      DrinkType & { brand: DrinkBrand; timesDrunk: number }
    >();

    barcodes.map((v) => {
      const type = drinkTypesDrunk.find(
        (dt) => !!dt.barcodes.find((b) => b.barcode == v.barcode),
      );

      if (!type) return;

      const initial = timesDrunkMap.get(type.id);
      timesDrunkMap.set(type.id, {
        ...type,
        timesDrunk: initial ? initial.timesDrunk + 1 : 1,
      });
    });

    // drinkTypesDrunk.map((v) => {
    //   const initial = timesDrunkMap.get(v.id);
    //   timesDrunkMap.set(v.id, {
    //     ...v,
    //     timesDrunk: initial ? initial.timesDrunk + 1 : 1,
    //   });
    // });

    return [...timesDrunkMap.values()].sort(
      (a, b) => b.timesDrunk - a.timesDrunk,
    );
  }),
});
