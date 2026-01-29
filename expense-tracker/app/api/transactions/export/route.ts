import { NextRequest, NextResponse } from "next/server";
import { getTransactions } from "@/lib/actions/transactions";
import { generateCSV } from "@/lib/utils/csv-export";
import { TransactionType } from "@prisma/client";
import { format } from "date-fns";

export async function GET(request: NextRequest) {
  try {
    // Parse filter parameters from query string
    const searchParams = request.nextUrl.searchParams;
    const filters: any = {};

    const type = searchParams.get("type");
    if (type && (type === "income" || type === "expense")) {
      filters.type = type as TransactionType;
    }

    const categoryId = searchParams.get("categoryId");
    if (categoryId) {
      filters.categoryId = categoryId;
    }

    const startDate = searchParams.get("startDate");
    if (startDate) {
      filters.startDate = new Date(startDate);
    }

    const endDate = searchParams.get("endDate");
    if (endDate) {
      filters.endDate = new Date(endDate);
    }

    const searchTerm = searchParams.get("search");
    if (searchTerm) {
      filters.searchTerm = searchTerm;
    }

    // Fetch transactions with filters
    const result = await getTransactions(filters);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    // Generate CSV content from transactions array
    const transactions = result.data.transactions || [];
    const csvContent = generateCSV(transactions);

    // Add UTF-8 BOM for Excel compatibility
    const bom = "\ufeff";
    const csvWithBom = bom + csvContent;

    // Generate filename with current date
    const currentDate = format(new Date(), "yyyy-MM-dd");
    const filename = `transactions_${currentDate}.csv`;

    // Return CSV file with proper headers
    return new NextResponse(csvWithBom, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: "Failed to export transactions" },
      { status: 500 },
    );
  }
}
