import { NextResponse } from "next/server";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import { getSession } from "@/lib/auth";
import { revalidateProductCaches } from "@/lib/revalidation";
import { ServiceError } from "@/lib/services/errors";
import { createProduct, listProducts } from "@/lib/services/product.service";
import { formatZodFieldErrors } from "@/lib/validations/helpers";
import { productFormSchema } from "@/lib/validations/product.schema";
import type { ProductSortOption } from "@/types";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || undefined;
    const category =
      searchParams.get("category")?.trim().toLowerCase() || undefined;
    const subCategory =
      searchParams.get("subCategory")?.trim().toLowerCase() || undefined;
    const brand = searchParams.get("brand")?.trim() || undefined;
    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");
    const sortParam = searchParams.get("sort") as ProductSortOption | null;

    const result = await listProducts({
      search,
      category,
      subCategory,
      brand,
      minPrice: minPriceParam ? Number(minPriceParam) : undefined,
      maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
      page: pageParam ? Number(pageParam) : 1,
      limit: limitParam ? Number(limitParam) : 8,
      sort: sortParam ?? "featured",
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      throw new ServiceError(401, "Authentication required.");
    }
    if (session.role !== "ADMIN") {
      throw new ServiceError(403, "Admin privileges required.");
    }

    const raw = await parseJsonBody(request);
    const parsed = productFormSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ServiceError(
        400,
        "Invalid product payload.",
        formatZodFieldErrors(parsed.error),
      );
    }

    const product = await createProduct(parsed.data);
    revalidateProductCaches(product.id, product.slug);

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
