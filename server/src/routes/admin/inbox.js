export async function inbox(db) {
  const now = new Date();
  const [recent, due, buckets] = await Promise.all([
    db.enquiry.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        customerName: true,
        organization: true,
        city: true,
        enquiryNumber: true,
        status: true,
        createdAt: true,
        priority: true,
        _count: { select: { items: true } },
      },
    }),
    db.enquiryFollowUp.findMany({
      where: {
        status: "PENDING",
        enquiry: { deletedAt: null },
        OR: [{ reminderAt: { lte: now } }, { scheduledAt: { lte: now } }],
      },
      orderBy: { scheduledAt: "asc" },
      take: 20,
      select: { id: true, title: true, scheduledAt: true, enquiryId: true },
    }),
    db.enquiry.groupBy({
      by: ["status"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
  ]);
  return {
    recent,
    due,
    counts: Object.fromEntries(buckets.map((x) => [x.status, x._count._all])),
  };
}

export async function report(db, period) {
  const days = [7, 30, 90].includes(Number(period)) ? Number(period) : 30;
  const day = 86400000,
    offset = 19800000;
  const from = new Date(
    Math.floor((Date.now() + offset) / day) * day - offset - (days - 1) * day,
  );
  const where = { deletedAt: null, createdAt: { gte: from } };
  const [status, cities, products, source, traffic] = await Promise.all([
    db.enquiry.groupBy({ by: ["status"], where, _count: { _all: true } }),
    db.enquiry.groupBy({
      by: ["city"],
      where,
      _count: { _all: true },
      orderBy: { _count: { city: "desc" } },
      take: 8,
    }),
    db.enquiryItem.groupBy({
      by: ["productName", "productCode"],
      where: { enquiry: where },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 8,
    }),
    db.enquiry.groupBy({ by: ["source"], where, _count: { _all: true } }),
    process.env.SPI_TRAFFIC === "true"
      ? db.$queryRaw`SELECT event, page, sum(hits)::int AS hits FROM public.spi_traffic WHERE day >= ${new Date(+from + offset).toISOString().slice(0, 10)}::date GROUP BY event, page ORDER BY hits DESC`.catch(
          () => null,
        )
      : null,
  ]);
  const total = status.reduce((sum, s) => sum + s._count._all, 0);
  return {
    days,
    total,
    converted: status.find((x) => x.status === "CONVERTED")?._count._all || 0,
    stages: status.map((x) => [x.status, x._count._all]),
    cities: cities.map((x) => [x.city || "Unspecified", x._count._all]),
    sources: source.map((x) => [x.source, x._count._all]),
    products: products.map((x) => [
      [x.productCode, x.productName].filter(Boolean).join(" · "),
      x._sum.quantity,
    ]),
    traffic: traffic?.map((x) => [x.event + " · " + x.page, x.hits]) ?? null,
  };
}
