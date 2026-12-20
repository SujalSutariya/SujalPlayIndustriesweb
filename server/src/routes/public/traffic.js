import { rateLimit } from "express-rate-limit";
import { prisma } from "../../config/database.js";
export function traffic(router) {
  router.post(
    "/traffic",
    rateLimit({ windowMs: 60000, limit: 120 }),
    async (req, res) => {
      if (process.env.SPI_TRAFFIC !== "true") return res.sendStatus(204);
      const { event, page } = req.body || {};
      if (
        !["view", "whatsapp", "catalogue", "share"].includes(event) ||
        typeof page !== "string" ||
        page.length > 270 ||
        (!/^\/(?:products|projects|about|contact|gallery|enquiry)?$/.test(
          page,
        ) &&
          !/^\/products\/[a-z0-9-]+\/[a-z0-9-]+$/.test(page))
      )
        return res.sendStatus(400);
      try {
        if (page.split("/").length === 4) {
          const [, , category, slug] = page.split("/");
          if (
            !(await prisma.product.findFirst({
              where: {
                slug,
                status: "PUBLISHED",
                deletedAt: null,
                category: {
                  slug: category,
                  status: "PUBLISHED",
                  deletedAt: null,
                },
              },
              select: { id: true },
            }))
          )
            return res.sendStatus(204);
        }
        await prisma.$executeRaw`INSERT INTO public.spi_traffic(day,event,page) VALUES ((now() at time zone 'Asia/Kolkata')::date,${event},${page}) ON CONFLICT(day,event,page) DO UPDATE SET hits=spi_traffic.hits+1`;
        res.sendStatus(204);
      } catch {
        res.sendStatus(503);
      }
    },
  );
}
