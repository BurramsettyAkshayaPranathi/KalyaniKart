package com.shop.platform.config;

import com.shop.platform.entity.*;
import com.shop.platform.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final RetailProductRepository retailProductRepository;
    private final WholesaleProductRepository wholesaleProductRepository;
    private final OrderRepository orderRepository;
    private final AdminSetupStateRepository adminSetupStateRepository;

    public DataSeeder(UserRepository userRepository,
                      CategoryRepository categoryRepository,
                      RetailProductRepository retailProductRepository,
                      WholesaleProductRepository wholesaleProductRepository,
                      OrderRepository orderRepository,
                      AdminSetupStateRepository adminSetupStateRepository) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.retailProductRepository = retailProductRepository;
        this.wholesaleProductRepository = wholesaleProductRepository;
        this.orderRepository = orderRepository;
        this.adminSetupStateRepository = adminSetupStateRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        ensureAdminSetupState();
        seedCatalogAndOrders();
    }

    private void ensureAdminSetupState() {
        adminSetupStateRepository.ensureBootstrapRow();
        boolean adminExists = userRepository.existsByRole(Role.ADMIN);
        AdminSetupState setupState = adminSetupStateRepository.findByIdForUpdate(1)
                .orElseThrow(() -> new IllegalStateException("Administrator setup state could not be initialized."));
        if (adminExists) {
            setupState.setCompleted(true);
        }
        adminSetupStateRepository.save(setupState);
    }

    private void seedCatalogAndOrders() {
        if (categoryRepository.count() > 0) {
            return;
        }

        // Retail Categories
        Category rRice = saveCat("Rice & Grains", "retail-rice", ChannelType.RETAIL, "Aged basmati, sona masoori, and daily staples");
        Category rDals = saveCat("Dals & Pulses", "retail-dals", ChannelType.RETAIL, "Unpolished toor, moong, chana, and urad dals");
        Category rOils = saveCat("Cooking Oils", "retail-oils", ChannelType.RETAIL, "Cold-pressed groundnut, sunflower oil, and cow ghee");
        Category rSpices = saveCat("Spices & Masalas", "retail-spices", ChannelType.RETAIL, "Aromatic whole spices and stone-ground powders");
        Category rSnacks = saveCat("Snacks", "retail-snacks", ChannelType.RETAIL, "Crispy namkeen, roasted mixtures, and savory treats");
        Category rBev = saveCat("Beverages", "retail-beverages", ChannelType.RETAIL, "Filter coffee, Assam tea, and refreshing drinks");
        Category rBiscuits = saveCat("Biscuits", "retail-biscuits", ChannelType.RETAIL, "Butter cookies, Marie, and whole-wheat biscuits");
        Category rPersonal = saveCat("Personal Care", "retail-personal-care", ChannelType.RETAIL, "Herbal soaps, hair oils, and oral care");
        Category rHouse = saveCat("Household Products", "retail-household", ChannelType.RETAIL, "Detergents, dishwash gels, and surface cleaners");

        // Wholesale Categories
        Category wRice = saveCat("Bulk Rice & Grain Bags", "wholesale-rice-bags", ChannelType.WHOLESALE, "25 kg & 50 kg commercial bags for retailers and hotels");
        Category wDals = saveCat("Bulk Dals & Pulses Sacks", "wholesale-dals-sacks", ChannelType.WHOLESALE, "30 kg graded sacks for kirana & catering supply");
        Category wOils = saveCat("Bulk Oils & Tins", "wholesale-oils-tins", ChannelType.WHOLESALE, "15 L commercial tins and 12-bottle cartons");
        Category wSpices = saveCat("Wholesale Spices & Masalas", "wholesale-spices-cases", ChannelType.WHOLESALE, "Master cartons and 5 kg commercial spice packs");
        Category wSnacks = saveCat("Snacks & Biscuits Cases", "wholesale-snacks-cases", ChannelType.WHOLESALE, "Display boxes and master cartons for retail shelves");
        Category wBev = saveCat("Wholesale Beverages", "wholesale-beverages-cases", ChannelType.WHOLESALE, "Bulk tea, coffee, and drink cartons");
        Category wHouse = saveCat("Wholesale Home & Personal Care", "wholesale-household-cases", ChannelType.WHOLESALE, "Bulk detergent & soap cases for supermarkets");

        // Retail Products
        RetailProduct rp1 = saveRetail(rRice, "RTL-RICE-001", "Royal Sona Masoori Rice", "Aged 12-month steamed Sona Masoori rice, light and fluffy for daily meals.", "5 kg", "360.00", "315.00", "12% OFF", 48, 12, "/images/products/rice.svg", true);
        RetailProduct rp2 = saveRetail(rRice, "RTL-RICE-002", "Heritage Extra-Long Basmati Rice", "Aromatic aged basmati ideal for biryani and pulao.", "1 kg", "165.00", "139.00", "15% OFF", 60, 15, "/images/products/rice.svg", true);
        RetailProduct rp3 = saveRetail(rDals, "RTL-DAL-001", "FarmFresh Unpolished Toor Dal", "Protein-rich unpolished yellow pigeon peas sorted for purity.", "1 kg", "178.00", "154.00", "13% OFF", 55, 15, "/images/products/dal.svg", true);
        RetailProduct rp4 = saveRetail(rDals, "RTL-DAL-002", "Green Valley Moong Dal", "Split yellow moong dal, quick-cooking and easy to digest.", "1 kg", "150.00", "132.00", "Save 18", 11, 15, "/images/products/dal.svg", false);
        RetailProduct rp5 = saveRetail(rOils, "RTL-OIL-001", "PurePress Cold-Pressed Groundnut Oil", "Wood-pressed groundnut oil retaining natural aroma and nutrients.", "1 L", "240.00", "210.00", "12% OFF", 36, 12, "/images/products/oil.svg", true);
        RetailProduct rp6 = saveRetail(rOils, "RTL-OIL-002", "SunDrop Refined Sunflower Oil", "Light, vitamin-enriched everyday cooking oil.", "1 L", "165.00", "145.00", "Family Deal", 9, 15, "/images/products/oil.svg", false);
        RetailProduct rp7 = saveRetail(rSpices, "RTL-SPC-001", "Salem Haldi Turmeric Powder", "High-curcumin pure turmeric ground at low temperatures.", "250 g", "95.00", "78.00", "18% OFF", 70, 15, "/images/products/spices.svg", true);
        RetailProduct rp8 = saveRetail(rSpices, "RTL-SPC-002", "Guntur Red Chilli Powder", "Vibrant colour and balanced heat for curries and pickles.", "250 g", "115.00", "96.00", "16% OFF", 42, 12, "/images/products/spices.svg", false);
        RetailProduct rp9 = saveRetail(rSnacks, "RTL-SNK-001", "Madras Crunchy Mixture", "Traditional spicy besan sev, peanuts, and curry-leaf mixture.", "400 g", "120.00", "99.00", "Weekend Offer", 35, 10, "/images/products/snacks.svg", true);
        RetailProduct rp10 = saveRetail(rSnacks, "RTL-SNK-002", "Roasted Masala Makhana", "Light fox-nut snack roasted in olive oil with rock salt & herbs.", "100 g", "140.00", "118.00", "15% OFF", 8, 12, "/images/products/snacks.svg", false);
        RetailProduct rp11 = saveRetail(rBev, "RTL-BEV-001", "Coorg Estate Filter Coffee Powder", "80:20 Arabica coffee and chicory blend for rich South Indian filter kaapi.", "500 g", "290.00", "249.00", "14% OFF", 32, 10, "/images/products/beverages.svg", true);
        RetailProduct rp12 = saveRetail(rBev, "RTL-BEV-002", "Assam Gold CTC Leaf Tea", "Strong malty Assam tea granules for morning chai.", "500 g", "245.00", "215.00", "12% OFF", 40, 10, "/images/products/beverages.svg", false);
        RetailProduct rp13 = saveRetail(rBiscuits, "RTL-BSC-001", "BakeHouse Butter Cashew Cookies", "Crisp bakery-style butter biscuits studded with roasted cashews.", "300 g", "90.00", "75.00", "Buy 2 Save 30", 64, 15, "/images/products/biscuits.svg", false);
        RetailProduct rp14 = saveRetail(rBiscuits, "RTL-BSC-002", "NutriGrain Honey Oats Biscuits", "High-fibre tea-time biscuits made with whole wheat and oats.", "250 g", "70.00", "58.00", "17% OFF", 50, 15, "/images/products/biscuits.svg", false);
        RetailProduct rp15 = saveRetail(rPersonal, "RTL-PER-001", "Neem & Tulsi Herbal Bath Soap (Pack of 4)", "Gentle botanical cleansing bars enriched with pure neem oil.", "4 x 100 g", "160.00", "134.00", "Value Pack", 44, 12, "/images/products/personal.svg", false);
        RetailProduct rp16 = saveRetail(rPersonal, "RTL-PER-002", "Pure Coconut Nourishing Hair Oil", "100% pure cold-extracted coconut oil for hair & skin.", "500 ml", "195.00", "168.00", "14% OFF", 29, 10, "/images/products/personal.svg", false);
        RetailProduct rp17 = saveRetail(rHouse, "RTL-HSE-001", "SparkleClean Liquid Laundry Detergent", "Colour-safe bio-enzyme detergent for front & top-load washers.", "1 L", "230.00", "189.00", "18% OFF", 25, 10, "/images/products/household.svg", true);
        RetailProduct rp18 = saveRetail(rHouse, "RTL-HSE-002", "LemonFresh Dishwash Gel", "Concentrated grease-cutting dishwash liquid gentle on hands.", "750 ml", "165.00", "138.00", "16% OFF", 7, 12, "/images/products/household.svg", false);

        // Wholesale Products
        WholesaleProduct wp1 = saveWholesale(wRice, "WHL-RICE-101", "Sona Masoori Commercial Rice Bag", "Grade-A steamed Sona Masoori rice packed in moisture-resistant PP sacks for retail & HoReCa.", "25 kg Bag", "1320.00", 5, 20, "4.50", 85, 15, "/images/products/rice.svg", true);
        WholesaleProduct wp2 = saveWholesale(wRice, "WHL-RICE-102", "Royal Aged Basmati Bulk Sack", "Long-grain aged basmati rice for restaurants, caterers, and supermarkets.", "25 kg Bag", "2850.00", 4, 15, "5.00", 40, 10, "/images/products/rice.svg", true);
        WholesaleProduct wp3 = saveWholesale(wDals, "WHL-DAL-101", "Unpolished Toor Dal Wholesale Sack", "Machine-cleaned yellow toor dal for grocery retailers.", "30 kg Bag", "3960.00", 3, 12, "4.00", 52, 12, "/images/products/dal.svg", true);
        WholesaleProduct wp4 = saveWholesale(wDals, "WHL-DAL-102", "Graded Chana Dal Commercial Bag", "Sortex clean Bengal gram dal in 30 kg wholesale sacks.", "30 kg Bag", "2640.00", 3, 15, "3.50", 9, 12, "/images/products/dal.svg", false);
        WholesaleProduct wp5 = saveWholesale(wOils, "WHL-OIL-101", "SunDrop Sunflower Oil 15L Tin", "Commercial 15-litre sealed tin for bakeries, restaurants, and loose retail.", "15 L Tin", "1980.00", 5, 20, "5.00", 60, 12, "/images/products/oil.svg", true);
        WholesaleProduct wp6 = saveWholesale(wOils, "WHL-OIL-102", "PurePress Groundnut Oil Master Carton", "12 x 1L retail bottles packed in corrugated master carton.", "12 x 1L Carton", "2160.00", 4, 15, "4.00", 34, 10, "/images/products/oil.svg", false);
        WholesaleProduct wp7 = saveWholesale(wSpices, "WHL-SPC-101", "Salem Turmeric Retail Pouch Master Case", "40 x 250g retail pouches ready for supermarket pegboards.", "40 Pack Case", "2480.00", 3, 10, "6.00", 45, 10, "/images/products/spices.svg", true);
        WholesaleProduct wp8 = saveWholesale(wSpices, "WHL-SPC-102", "Guntur Chilli Powder Bulk Catering Pack", "10 x 1kg commercial packs for restaurants & spice repacking.", "10 kg Box", "3100.00", 3, 10, "5.00", 8, 10, "/images/products/spices.svg", false);
        WholesaleProduct wp9 = saveWholesale(wSnacks, "WHL-SNK-101", "BakeHouse Cookies Display Carton", "24 x 300g retail packs in shelf-ready display boxes.", "24 Pack Box", "1440.00", 5, 25, "7.00", 72, 15, "/images/products/biscuits.svg", true);
        WholesaleProduct wp10 = saveWholesale(wSnacks, "WHL-SNK-102", "Madras Mixture Retail Carton", "30 x 400g sealed retail pouches for kirana counters.", "30 Pack Carton", "2340.00", 4, 15, "5.50", 38, 10, "/images/products/snacks.svg", false);
        WholesaleProduct wp11 = saveWholesale(wBev, "WHL-BEV-101", "Assam Gold Tea Wholesale Master Box", "20 x 500g retail tea packs with high retailer margin.", "20 Pack Box", "3600.00", 3, 12, "5.00", 28, 10, "/images/products/beverages.svg", false);
        WholesaleProduct wp12 = saveWholesale(wHouse, "WHL-HSE-101", "SparkleClean Detergent 1L Case", "12 x 1L retail bottles in heavy-duty master carton.", "12 Bottle Case", "1860.00", 5, 20, "6.00", 6, 10, "/images/products/household.svg", false);

        // Seed Historical Orders for Dashboard Charts, Order History, Invoices & AI Recommendations
        User customer = userRepository.findByEmail("customer@greenbasket.com").orElse(null);
        User wholesaler = userRepository.findByEmail("wholesale@greenbasket.com").orElse(null);
        if (customer == null || wholesaler == null) {
            return;
        }

        seedRetailOrder("RTL-20261124-A101", customer, LocalDateTime.now().minusDays(7), OrderStatus.DELIVERED,
                PaymentMethod.UPI, List.of(rp1, rp3, rp5), List.of(1, 2, 1));
        seedRetailOrder("RTL-20261127-B204", customer, LocalDateTime.now().minusDays(4), OrderStatus.DISPATCHED,
                PaymentMethod.CARD, List.of(rp1, rp5, rp7, rp11), List.of(1, 1, 2, 1));
        seedRetailOrder("RTL-20261129-C309", customer, LocalDateTime.now().minusDays(2), OrderStatus.CONFIRMED,
                PaymentMethod.CASH_ON_DELIVERY, List.of(rp2, rp3, rp13, rp17), List.of(2, 1, 2, 1));
        seedRetailOrder("RTL-20261201-D412", customer, LocalDateTime.now().minusHours(3), OrderStatus.PENDING,
                PaymentMethod.CASH_ON_DELIVERY, List.of(rp1, rp9, rp12), List.of(1, 2, 1));

        seedWholesaleOrder("WHL-20261125-W101", wholesaler, LocalDateTime.now().minusDays(6), OrderStatus.DELIVERED,
                PaymentMethod.BANK_TRANSFER, List.of(wp1, wp3, wp5), List.of(10, 5, 8));
        seedWholesaleOrder("WHL-20261130-W202", wholesaler, LocalDateTime.now().minusDays(1), OrderStatus.CONFIRMED,
                PaymentMethod.UPI, List.of(wp1, wp7, wp9), List.of(22, 5, 25));
    }

    private Category saveCat(String name, String slug, ChannelType channel, String desc) {
        Category c = new Category();
        c.setName(name);
        c.setSlug(slug);
        c.setChannel(channel);
        c.setDescription(desc);
        c.setActive(true);
        return categoryRepository.save(c);
    }

    private RetailProduct saveRetail(Category cat, String sku, String name, String desc, String unit,
                                     String mrp, String price, String offer, int stock, int threshold,
                                     String img, boolean featured) {
        RetailProduct p = new RetailProduct();
        p.setCategory(cat);
        p.setSku(sku);
        p.setName(name);
        p.setDescription(desc);
        p.setUnitLabel(unit);
        p.setMrp(new BigDecimal(mrp));
        p.setRetailPrice(new BigDecimal(price));
        p.setOfferLabel(offer);
        p.setStockQuantity(stock);
        p.setLowStockThreshold(threshold);
        p.setImageUrl(img);
        p.setFeatured(featured);
        p.setActive(true);
        return retailProductRepository.save(p);
    }

    private WholesaleProduct saveWholesale(Category cat, String sku, String name, String desc, String bulkUnit,
                                           String price, int moq, int discThreshold, String discPct,
                                           int stock, int threshold, String img, boolean featured) {
        WholesaleProduct p = new WholesaleProduct();
        p.setCategory(cat);
        p.setSku(sku);
        p.setName(name);
        p.setDescription(desc);
        p.setBulkUnit(bulkUnit);
        p.setWholesalePrice(new BigDecimal(price));
        p.setMinOrderQuantity(moq);
        p.setBulkDiscountThreshold(discThreshold);
        p.setBulkDiscountPercent(new BigDecimal(discPct));
        p.setStockQuantity(stock);
        p.setLowStockThreshold(threshold);
        p.setImageUrl(img);
        p.setFeatured(featured);
        p.setActive(true);
        return wholesaleProductRepository.save(p);
    }

    private void seedRetailOrder(String orderNo, User user, LocalDateTime createdAt, OrderStatus status,
                                 PaymentMethod method, List<RetailProduct> products, List<Integer> qtys) {
        Order order = new Order();
        order.setOrderNumber(orderNo);
        order.setUser(user);
        order.setOrderType(ChannelType.RETAIL);
        order.setStatus(status);
        order.setShippingName(user.getFullName());
        order.setShippingPhone(user.getPhone());
        order.setShippingAddress(user.getAddress());
        order.setStockDeducted(status != OrderStatus.PENDING && status != OrderStatus.CANCELLED);
        order.setCreatedAt(createdAt);

        BigDecimal subtotal = BigDecimal.ZERO;
        for (int i = 0; i < products.size(); i++) {
            RetailProduct rp = products.get(i);
            int q = qtys.get(i);
            BigDecimal line = rp.getRetailPrice().multiply(BigDecimal.valueOf(q));
            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setRetailProduct(rp);
            oi.setProductName(rp.getName());
            oi.setUnitLabel(rp.getUnitLabel());
            oi.setQuantity(q);
            oi.setUnitPrice(rp.getRetailPrice());
            oi.setDiscountAmount(BigDecimal.ZERO);
            oi.setLineTotal(line);
            order.getItems().add(oi);
            subtotal = subtotal.add(line);
        }

        BigDecimal tax = subtotal.multiply(new BigDecimal("0.05")).setScale(2, java.math.RoundingMode.HALF_UP);
        order.setSubtotal(subtotal);
        order.setDiscountAmount(BigDecimal.ZERO);
        order.setTaxAmount(tax);
        order.setTotalAmount(subtotal.add(tax));

        Payment p = new Payment();
        p.setOrder(order);
        p.setPaymentMethod(method);
        p.setPaymentStatus(status == OrderStatus.PENDING ? PaymentStatus.PENDING : PaymentStatus.PAID);
        p.setAmount(order.getTotalAmount());
        if (p.getPaymentStatus() == PaymentStatus.PAID) {
            p.setPaidAt(createdAt);
            p.setTransactionReference("TXN-" + orderNo);
        }
        order.setPayment(p);
        orderRepository.save(order);
    }

    private void seedWholesaleOrder(String orderNo, User user, LocalDateTime createdAt, OrderStatus status,
                                    PaymentMethod method, List<WholesaleProduct> products, List<Integer> qtys) {
        Order order = new Order();
        order.setOrderNumber(orderNo);
        order.setUser(user);
        order.setOrderType(ChannelType.WHOLESALE);
        order.setStatus(status);
        order.setShippingName(user.getBusinessName());
        order.setShippingPhone(user.getPhone());
        order.setShippingAddress(user.getBusinessAddress());
        order.setGstNumber(user.getGstNumber());
        order.setStockDeducted(status != OrderStatus.PENDING && status != OrderStatus.CANCELLED);
        order.setCreatedAt(createdAt);

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal discTotal = BigDecimal.ZERO;
        for (int i = 0; i < products.size(); i++) {
            WholesaleProduct wp = products.get(i);
            int q = qtys.get(i);
            BigDecimal gross = wp.getWholesalePrice().multiply(BigDecimal.valueOf(q));
            BigDecimal disc = BigDecimal.ZERO;
            if (wp.getBulkDiscountThreshold() != null && q >= wp.getBulkDiscountThreshold()) {
                disc = gross.multiply(wp.getBulkDiscountPercent())
                        .divide(BigDecimal.valueOf(100), 2, java.math.RoundingMode.HALF_UP);
            }
            BigDecimal line = gross.subtract(disc);
            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setWholesaleProduct(wp);
            oi.setProductName(wp.getName());
            oi.setUnitLabel(wp.getBulkUnit());
            oi.setQuantity(q);
            oi.setUnitPrice(wp.getWholesalePrice());
            oi.setDiscountAmount(disc);
            oi.setLineTotal(line);
            order.getItems().add(oi);
            subtotal = subtotal.add(gross);
            discTotal = discTotal.add(disc);
        }

        BigDecimal net = subtotal.subtract(discTotal);
        BigDecimal tax = net.multiply(new BigDecimal("0.05")).setScale(2, java.math.RoundingMode.HALF_UP);
        order.setSubtotal(subtotal);
        order.setDiscountAmount(discTotal);
        order.setTaxAmount(tax);
        order.setTotalAmount(net.add(tax));

        Payment p = new Payment();
        p.setOrder(order);
        p.setPaymentMethod(method);
        p.setPaymentStatus(PaymentStatus.PAID);
        p.setAmount(order.getTotalAmount());
        p.setPaidAt(createdAt);
        p.setTransactionReference("WTXN-" + orderNo);
        order.setPayment(p);
        orderRepository.save(order);
    }
}
