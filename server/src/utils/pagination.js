
export function getPagination({ page, limit }) {

    const currentPage = Number(page);

    const pageSize = Number(limit);


    if (
        !Number.isInteger(currentPage) ||
        currentPage < 1 ||
        !Number.isInteger(pageSize) ||
        pageSize < 1 ||
        pageSize > 100
    ) {

        throw new RangeError(
            "Invalid pagination configuration."
        );

    }


    return {

        skip: (currentPage - 1) * pageSize,

        take: pageSize

    };

}


export function getPaginationMeta({
    page,
    limit,
    total
}) {

    const currentPage = Number(page);

    const pageSize = Number(limit);

    const totalPages = Math.ceil(
        total / pageSize
    );


    return {

        page: currentPage,

        limit: pageSize,

        total,

        totalPages,

        hasNextPage:
            currentPage < totalPages,

        hasPreviousPage:
            currentPage > 1

    };

}
