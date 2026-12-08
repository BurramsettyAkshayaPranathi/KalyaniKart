package com.shop.platform.service.impl;

import com.shop.platform.entity.ChannelType;
import com.shop.platform.entity.Order;
import com.shop.platform.entity.OrderItem;
import com.shop.platform.service.InvoiceService;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class InvoiceServiceImpl implements InvoiceService {

    @Override
    public byte[] generateInvoicePdf(Order order) {
        StringBuilder stream = new StringBuilder();

        // Header banner (emerald green)
        stream.append("0.086 0.502 0.239 rg\n");
        stream.append("36 742 523 64 re f\n");

        // Header text in white
        stream.append("BT\n1 1 1 rg\n/F2 18 Tf\n50 778 Td\n(")
              .append(escapePdf("GREENBASKET PROVISIONS & WHOLESALE AGENCY"))
              .append(") Tj\nET\n");
        stream.append("BT\n0.9 0.98 0.92 rg\n/F1 10 Tf\n50 758 Td\n(")
              .append(escapePdf(order.getOrderType() == ChannelType.WHOLESALE
                      ? "TAX INVOICE - WHOLESALE DISTRIBUTION"
                      : "RETAIL TAX INVOICE - PROVISION STORE"))
              .append(") Tj\nET\n");

        // Metadata block
        int y = 716;
        stream.append("BT\n0.1 0.1 0.1 rg\n/F2 11 Tf\n40 ").append(y).append(" Td\n(")
              .append(escapePdf("Invoice / Order #: " + order.getOrderNumber()))
              .append(") Tj\nET\n");

        String dateStr = order.getCreatedAt() != null
                ? order.getCreatedAt().format(DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm"))
                : "N/A";
        stream.append("BT\n/F1 10 Tf\n360 ").append(y).append(" Td\n(")
              .append(escapePdf("Date: " + dateStr))
              .append(") Tj\nET\n");

        y -= 18;
        stream.append("BT\n/F1 10 Tf\n40 ").append(y).append(" Td\n(")
              .append(escapePdf("Customer: " + order.getShippingName() + " | Phone: " + order.getShippingPhone()))
              .append(") Tj\nET\n");
        stream.append("BT\n/F1 10 Tf\n360 ").append(y).append(" Td\n(")
              .append(escapePdf("Status: " + order.getStatus().name()))
              .append(") Tj\nET\n");

        y -= 16;
        if (order.getGstNumber() != null && !order.getGstNumber().isBlank()) {
            stream.append("BT\n/F1 10 Tf\n40 ").append(y).append(" Td\n(")
                  .append(escapePdf("Buyer GSTIN: " + order.getGstNumber()
                          + (order.getUser().getBusinessName() != null ? " | " + order.getUser().getBusinessName() : "")))
                  .append(") Tj\nET\n");
            y -= 16;
        }

        String addr = order.getShippingAddress() != null ? order.getShippingAddress().replace("\n", ", ") : "";
        if (addr.length() > 85) {
            addr = addr.substring(0, 82) + "...";
        }
        stream.append("BT\n/F1 10 Tf\n40 ").append(y).append(" Td\n(")
              .append(escapePdf("Delivery Address: " + addr))
              .append(") Tj\nET\n");

        // Table Header
        y -= 28;
        stream.append("0.92 0.97 0.94 rg\n40 ").append(y - 6).append(" 515 22 re f\n");
        stream.append("0.086 0.502 0.239 rg\n");
        drawText(stream, "F2", 10, 48, y, "Item");
        drawText(stream, "F2", 10, 250, y, "Unit");
        drawText(stream, "F2", 10, 330, y, "Qty");
        drawText(stream, "F2", 10, 385, y, "Rate (INR)");
        drawText(stream, "F2", 10, 475, y, "Total (INR)");

        y -= 24;
        stream.append("0.15 0.15 0.15 rg\n");
        for (OrderItem item : order.getItems()) {
            if (y < 140) break;
            String name = item.getProductName();
            if (name.length() > 34) name = name.substring(0, 31) + "...";
            String unit = item.getUnitLabel();
            if (unit.length() > 14) unit = unit.substring(0, 11) + "...";

            drawText(stream, "F1", 9, 48, y, name);
            drawText(stream, "F1", 9, 250, y, unit);
            drawText(stream, "F1", 9, 330, y, String.valueOf(item.getQuantity()));
            drawText(stream, "F1", 9, 385, y, item.getUnitPrice().toPlainString());
            drawText(stream, "F1", 9, 475, y, item.getLineTotal().toPlainString());

            y -= 18;
            stream.append("0.88 0.9 0.89 RG\n0.5 w\n40 ").append(y + 12).append(" m 555 ").append(y + 12).append(" l S\n");
        }

        // Summary Totals
        y -= 16;
        stream.append("0.1 0.1 0.1 rg\n");
        drawText(stream, "F1", 10, 370, y, "Subtotal:");
        drawText(stream, "F1", 10, 475, y, "INR " + order.getSubtotal().toPlainString());
        y -= 16;
        drawText(stream, "F1", 10, 370, y, "Discount:");
        drawText(stream, "F1", 10, 475, y, "- INR " + order.getDiscountAmount().toPlainString());
        y -= 16;
        drawText(stream, "F1", 10, 370, y, "Tax (GST 5%):");
        drawText(stream, "F1", 10, 475, y, "INR " + order.getTaxAmount().toPlainString());
        y -= 20;
        stream.append("0.086 0.502 0.239 rg\n");
        drawText(stream, "F2", 12, 370, y, "Grand Total:");
        drawText(stream, "F2", 12, 475, y, "INR " + order.getTotalAmount().toPlainString());

        if (order.getPayment() != null) {
            y -= 24;
            stream.append("0.25 0.25 0.25 rg\n");
            drawText(stream, "F1", 9, 40, y,
                    "Payment Method: " + order.getPayment().getPaymentMethod().name()
                            + " | Payment Status: " + order.getPayment().getPaymentStatus().name());
        }

        drawText(stream, "F1", 8, 40, 46,
                "Thank you for shopping with GreenBasket Provisions & Wholesale Agency. Computer-generated invoice.");

        return buildSinglePagePdf(stream.toString());
    }

    private void drawText(StringBuilder sb, String font, int size, int x, int y, String text) {
        sb.append("BT\n/").append(font).append(" ").append(size).append(" Tf\n")
          .append(x).append(" ").append(y).append(" Td\n(")
          .append(escapePdf(text)).append(") Tj\nET\n");
    }

    private String escapePdf(String input) {
        if (input == null) return "";
        return input.replace("\\", "\\\\")
                .replace("(", "\\(")
                .replace(")", "\\)")
                .replaceAll("[^\\x20-\\x7E]", " ");
    }

    private byte[] buildSinglePagePdf(String contentStream) {
        byte[] streamBytes = contentStream.getBytes(StandardCharsets.US_ASCII);
        List<Integer> offsets = new ArrayList<>();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        writeAscii(out, "%PDF-1.4\n");

        offsets.add(out.size());
        writeAscii(out, "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

        offsets.add(out.size());
        writeAscii(out, "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

        offsets.add(out.size());
        writeAscii(out, "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] " +
                "/Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n");

        offsets.add(out.size());
        writeAscii(out, "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n");

        offsets.add(out.size());
        writeAscii(out, "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n");

        offsets.add(out.size());
        writeAscii(out, "6 0 obj\n<< /Length " + streamBytes.length + " >>\nstream\n");
        out.writeBytes(streamBytes);
        writeAscii(out, "\nendstream\nendobj\n");

        int xrefOffset = out.size();
        writeAscii(out, "xref\n0 " + (offsets.size() + 1) + "\n");
        writeAscii(out, "0000000000 65535 f \n");
        for (int off : offsets) {
            writeAscii(out, String.format("%010d 00000 n \n", off));
        }
        writeAscii(out, "trailer\n<< /Size " + (offsets.size() + 1) + " /Root 1 0 R >>\n");
        writeAscii(out, "startxref\n" + xrefOffset + "\n%%EOF\n");

        return out.toByteArray();
    }

    private void writeAscii(ByteArrayOutputStream out, String text) {
        out.writeBytes(text.getBytes(StandardCharsets.US_ASCII));
    }
}
