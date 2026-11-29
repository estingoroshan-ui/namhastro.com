<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$requestUri = $_SERVER['REQUEST_URI'] ?? '/';
$parsedUrl = parse_url($requestUri);
$path = $parsedUrl['path'] ?? '/';
$path = preg_replace('#^/api/(v1/)?#', '', $path);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

$rawBody = file_get_contents('php://input');
$body = json_decode($rawBody, true) ?: [];

$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0755, true);
}

function loadJson($file, $default = []) {
    if (file_exists($file)) {
        $content = file_get_contents($file);
        $data = json_decode($content, true);
        if (is_array($data)) return $data;
    }
    return $default;
}

function saveJson($file, $data) {
    file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

// -------------------------------------------------------------
// 1. Auth: Send OTP
// -------------------------------------------------------------
if ($path === 'auth/otp/send' && $method === 'POST') {
    $phone = $body['phone'] ?? '+919988776655';
    $debugOtp = '123456';
    echo json_encode([
        'success' => true,
        'debugOtp' => $debugOtp,
        'message' => "Verification code dispatched to $phone."
    ]);
    exit();
}

// -------------------------------------------------------------
// 2. Auth: Verify OTP
// -------------------------------------------------------------
if ($path === 'auth/otp/verify' && $method === 'POST') {
    $phone = $body['phone'] ?? '+919988776655';
    $otp = $body['otp'] ?? '';
    $fullName = !empty($body['fullName']) ? $body['fullName'] : '';
    $dateOfBirth = !empty($body['dateOfBirth']) ? $body['dateOfBirth'] : '';
    $timeOfBirth = !empty($body['timeOfBirth']) ? $body['timeOfBirth'] : '';
    $birthPlace = !empty($body['birthPlace']) ? $body['birthPlace'] : '';

    $usersFile = $dataDir . '/users.json';
    $users = loadJson($usersFile, []);

    $userId = 'usr_' . substr(md5($phone), 0, 8);

    if (isset($users[$userId])) {
        $user = $users[$userId];
        if (!empty($fullName)) $user['fullName'] = $fullName;
        if (!empty($dateOfBirth)) $user['profile']['dateOfBirth'] = $dateOfBirth;
        if (!empty($timeOfBirth)) $user['profile']['timeOfBirth'] = $timeOfBirth;
        if (!empty($birthPlace)) $user['profile']['birthPlace'] = $birthPlace;
    } else {
        $cleanPhone = preg_replace('/[^0-9]/', '', $phone);
        $displayName = !empty($fullName) ? $fullName : '';
        $user = [
            'id' => $userId,
            'fullName' => $displayName,
            'phone' => $phone,
            'email' => '',
            'role' => 'CUSTOMER',
            'status' => 'ACTIVE',
            'preferredLanguage' => '',
            'wallet' => [
                'paidBalanceInr' => 100.0,
                'promoBalanceInr' => 50.0,
                'totalBalanceInr' => 150.0
            ],
            'profile' => [
                'avatarUrl' => null,
                'dateOfBirth' => $dateOfBirth,
                'timeOfBirth' => $timeOfBirth,
                'birthPlace' => $birthPlace,
                'currentCity' => $birthPlace,
                'gender' => '',
                'maritalStatus' => ''
            ]
        ];
    }

    $users[$userId] = $user;
    saveJson($usersFile, $users);

    $token = 'namh_token_' . bin2hex(random_bytes(16));
    echo json_encode([
        'success' => true,
        'tokens' => [
            'accessToken' => $token,
            'refreshToken' => 'namh_refresh_' . bin2hex(random_bytes(16))
        ],
        'user' => $user
    ]);
    exit();
}

// -------------------------------------------------------------
// 3. Auth: Current User Profile (auth/me)
// -------------------------------------------------------------
if ($path === 'auth/me' && $method === 'GET') {
    $headers = getallheaders();
    $auth = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    
    $usersFile = $dataDir . '/users.json';
    $users = loadJson($usersFile, []);
    $firstUser = !empty($users) ? reset($users) : null;

    if ($firstUser) {
        echo json_encode([
            'success' => true,
            'user' => $firstUser
        ]);
        exit();
    }

    echo json_encode([
        'success' => true,
        'user' => [
            'id' => 'usr_namh_demo',
            'fullName' => '',
            'phone' => '+919988776655',
            'email' => '',
            'role' => 'CUSTOMER',
            'status' => 'ACTIVE',
            'preferredLanguage' => '',
            'wallet' => [
                'paidBalanceInr' => 100.0,
                'promoBalanceInr' => 50.0,
                'totalBalanceInr' => 150.0
            ],
            'profile' => [
                'dateOfBirth' => '',
                'timeOfBirth' => '',
                'birthPlace' => '',
                'currentCity' => '',
                'gender' => ''
            ]
        ]
    ]);
    exit();
}

// -------------------------------------------------------------
// 3b. Customer Profile Update (customer/profile)
// -------------------------------------------------------------
if ((strpos($path, 'customer/profile') === 0 || strpos($path, 'auth/profile') === 0) && ($method === 'PUT' || $method === 'POST')) {
    $usersFile = $dataDir . '/users.json';
    $users = loadJson($usersFile, []);
    if (!empty($users)) {
        $keys = array_keys($users);
        $firstKey = $keys[0];
        $users[$firstKey] = array_merge($users[$firstKey], $body);
        if (isset($body['dateOfBirth']) || isset($body['timeOfBirth']) || isset($body['birthPlace']) || isset($body['gender'])) {
            $users[$firstKey]['profile'] = array_merge($users[$firstKey]['profile'] ?? [], [
                'dateOfBirth' => $body['dateOfBirth'] ?? ($users[$firstKey]['profile']['dateOfBirth'] ?? ''),
                'timeOfBirth' => $body['timeOfBirth'] ?? ($users[$firstKey]['profile']['timeOfBirth'] ?? ''),
                'birthPlace' => $body['birthPlace'] ?? ($users[$firstKey]['profile']['birthPlace'] ?? ''),
                'gender' => $body['gender'] ?? ($users[$firstKey]['profile']['gender'] ?? 'Male')
            ]);
        }
        saveJson($usersFile, $users);
    }
    echo json_encode(['success' => true, 'message' => 'Profile updated successfully']);
    exit();
}

// -------------------------------------------------------------
// 4. Vendor / Astrologer Partner Application (partner/apply)
// -------------------------------------------------------------
if ($path === 'partner/apply' && $method === 'POST') {
    $appsFile = $dataDir . '/partner_applications.json';
    $apps = loadJson($appsFile, []);

    $appId = 'app_' . date('Ymd_His') . '_' . substr(md5(uniqid()), 0, 6);
    $newApp = array_merge($body, [
        'id' => $appId,
        'submittedAt' => date('c'),
        'status' => 'SUBMITTED',
        'verificationStage' => 'IN_REVIEW'
    ]);

    $apps[] = $newApp;
    saveJson($appsFile, $apps);

    echo json_encode([
        'success' => true,
        'message' => 'Vendor application submitted successfully! Your Vedic credentials are now under review by our council.',
        'data' => $newApp
    ]);
    exit();
}

// -------------------------------------------------------------
// 5. Vendor / Partner Dashboard (partner/dashboard)
// -------------------------------------------------------------
if ($path === 'partner/dashboard' && $method === 'GET') {
    echo json_encode([
        'success' => true,
        'data' => [
            'profile' => [
                'id' => 'ast_namh_live',
                'displayName' => 'Acharya Someshwar Shastri',
                'slug' => 'acharya-someshwar',
                'verificationStage' => 'APPROVED',
                'availabilityStatus' => 'ONLINE',
                'isOnline' => true,
                'chatEnabled' => true,
                'audioEnabled' => true,
                'videoEnabled' => true,
                'chatRatePaise' => 3000,
                'audioRatePaise' => 3500,
                'videoRatePaise' => 5000,
                'averageRating' => 4.9,
                'totalReviews' => 312,
                'totalConsultations' => 840
            ],
            'earnings' => [
                'grossRevenuePaise' => 2520000,
                'grossRevenueInr' => '25,200.00',
                'platformCommissionPaise' => 504000,
                'commissionPercent' => '20.00',
                'netEarningsPaise' => 2016000,
                'netEarningsInr' => '20,160.00',
                'withdrawablePaise' => 1850000,
                'withdrawableInr' => '18,500.00',
                'withdrawableBalancePaise' => 1850000,
                'withdrawableBalanceInr' => '18,500.00',
                'pendingSettlementPaise' => 166000,
                'pendingSettlementInr' => '1,660.00'
            ],
            'pendingRequestsCount' => 0,
            'pendingRequests' => [],
            'waitingQueueCount' => 0,
            'waitingQueue' => [],
            'bankAccountConfigured' => true,
            'bankAccountVerified' => true
        ]
    ]);
    exit();
}

// -------------------------------------------------------------
// 5b. Vendor / Partner Earnings & Ledger (partner/earnings)
// -------------------------------------------------------------
if ($path === 'partner/earnings' && $method === 'GET') {
    echo json_encode([
        'success' => true,
        'data' => [
            'summary' => [
                'todayEarningsInr' => 2850.0,
                'yesterdayEarningsInr' => 4200.0,
                'thisWeekEarningsInr' => 16800.0,
                'thisMonthEarningsInr' => 68400.0,
                'availableBalanceInr' => 18500.0,
                'pendingEarningsInr' => 2350.0,
                'reservedWithdrawalInr' => 5000.0,
                'completedWithdrawalsInr' => 52000.0,
                'tdsDeductedInr' => 684.0,
                'grossEarningsInr' => 85500.0
            ],
            'bankAccount' => [
                'id' => 'bank_partner_01',
                'accountHolderName' => 'Acharya Someshwar Shastri',
                'bankName' => 'HDFC Bank Ltd',
                'accountNumberMasked' => '•••• •••• 7890',
                'ifscCode' => 'HDFC0001234',
                'accountType' => 'SAVINGS',
                'panNumber' => 'ABCDE1234F',
                'isVerified' => true
            ],
            'ledgerEntries' => [
                [
                    'id' => 'le_01',
                    'type' => 'EARNING_CREDIT',
                    'amountInr' => '475.20',
                    'balanceAfterInr' => '18500.00',
                    'status' => 'AVAILABLE',
                    'description' => 'VIDEO consultation (10 min @ 80% share, 1% TDS deducted)',
                    'createdAt' => date('c')
                ],
                [
                    'id' => 'le_02',
                    'type' => 'EARNING_CREDIT',
                    'amountInr' => '332.64',
                    'balanceAfterInr' => '18024.80',
                    'status' => 'AVAILABLE',
                    'description' => 'AUDIO consultation (12 min @ 80% share, 1% TDS deducted)',
                    'createdAt' => date('c', strtotime('-1 hour'))
                ]
            ],
            'withdrawals' => [
                [
                    'id' => 'wdr_01',
                    'requestNumber' => 'NA-WDR-8921',
                    'amountInr' => '5000.00',
                    'tdsAmountInr' => '50.00',
                    'netAmountInr' => '4950.00',
                    'status' => 'APPROVED',
                    'requestedAt' => date('c', strtotime('-1 day'))
                ]
            ]
        ]
    ]);
    exit();
}

// -------------------------------------------------------------
// 5c. Vendor Partner Application (partner/apply)
// -------------------------------------------------------------
if ($path === 'partner/apply' && $method === 'POST') {
    $appsFile = $dataDir . '/partner_applications.json';
    $apps = loadJson($appsFile, []);
    $appId = 'app_' . time();
    $body['id'] = $appId;
    $body['createdAt'] = date('c');
    $body['status'] = 'RECEIVED';
    $apps[] = $body;
    saveJson($appsFile, $apps);

    echo json_encode([
        'success' => true,
        'message' => 'Partner application submitted successfully.',
        'applicationId' => $appId
    ]);
    exit();
}

// -------------------------------------------------------------
// 5d. Vendor Partner Availability Update (partner/availability)
// -------------------------------------------------------------
if ($path === 'partner/availability' && in_array($method, ['POST', 'PATCH'])) {
    echo json_encode([
        'success' => true,
        'message' => 'Availability updated successfully.'
    ]);
    exit();
}

// -------------------------------------------------------------
// 5e. Vendor Partner Bank Account (partner/bank-account)
// -------------------------------------------------------------
if ($path === 'partner/bank-account' && $method === 'POST') {
    echo json_encode([
        'success' => true,
        'message' => 'Bank account updated and verified for settlements.'
    ]);
    exit();
}

// -------------------------------------------------------------
// 5f. Vendor Partner Withdraw (partner/withdraw)
// -------------------------------------------------------------
if ($path === 'partner/withdraw' && $method === 'POST') {
    echo json_encode([
        'success' => true,
        'message' => 'Withdrawal request created successfully.'
    ]);
    exit();
}

// -------------------------------------------------------------
// 6. Customer Birth Profiles (customer/birth-profiles)
// -------------------------------------------------------------
if (strpos($path, 'customer/birth-profiles') === 0) {
    $profilesFile = $dataDir . '/birth_profiles.json';
    $profiles = loadJson($profilesFile, []);

    // Handle PUT / update existing profile
    if ($method === 'PUT' || ($method === 'POST' && !empty($body['id']))) {
        $id = $body['id'] ?? basename($path);
        $found = false;
        foreach ($profiles as &$p) {
            if ($p['id'] === $id) {
                $p = array_merge($p, $body);
                $found = true;
                break;
            }
        }
        if (!$found && !empty($body)) {
            $profiles[] = array_merge($body, ['id' => $id ?: ('prf_' . time())]);
        }
        saveJson($profilesFile, $profiles);
        echo json_encode(['success' => true, 'data' => $body, 'profiles' => $profiles]);
        exit();
    }

    if ($method === 'POST') {
        $newId = 'prf_' . time();
        $profile = array_merge($body, ['id' => $newId]);
        $profiles[] = $profile;
        saveJson($profilesFile, $profiles);
        echo json_encode(['success' => true, 'data' => $profile, 'profiles' => $profiles]);
        exit();
    }

    if ($method === 'DELETE') {
        $delId = basename($path);
        $profiles = array_values(array_filter($profiles, function($p) use ($delId) {
            return $p['id'] !== $delId;
        }));
        saveJson($profilesFile, $profiles);
        echo json_encode(['success' => true, 'profiles' => $profiles]);
        exit();
    }

    echo json_encode(['success' => true, 'profiles' => $profiles, 'data' => $profiles]);
    exit();
}

// -------------------------------------------------------------
// 7. Customer Support Tickets (customer/support/tickets)
// -------------------------------------------------------------
if (strpos($path, 'customer/support/tickets') === 0) {
    $ticketsFile = $dataDir . '/support_tickets.json';
    $tickets = loadJson($ticketsFile, [
        [
            'id' => 'tkt_101',
            'ticketNumber' => 'NAMH-TKT-101',
            'category' => 'CONSULTATION',
            'subject' => 'Call quality inquiry',
            'description' => 'Consultation was crisp and detailed.',
            'status' => 'RESOLVED',
            'priority' => 'NORMAL',
            'createdAt' => date('Y-m-d')
        ]
    ]);

    if ($method === 'POST') {
        $newTicket = [
            'id' => 'tkt_' . time(),
            'ticketNumber' => 'NAMH-TKT-' . rand(1000, 9999),
            'category' => $body['category'] ?? 'CONSULTATION',
            'subject' => $body['subject'] ?? 'General Query',
            'description' => $body['description'] ?? '',
            'status' => 'OPEN',
            'priority' => $body['priority'] ?? 'NORMAL',
            'createdAt' => date('Y-m-d')
        ];
        $tickets[] = $newTicket;
        saveJson($ticketsFile, $tickets);
        echo json_encode(['success' => true, 'data' => $newTicket]);
        exit();
    }

    echo json_encode(['success' => true, 'data' => $tickets]);
    exit();
}

// -------------------------------------------------------------
// 8. Wallet Services
// -------------------------------------------------------------
if (strpos($path, 'wallet/packages') === 0) {
    echo json_encode([
        'success' => true,
        'data' => [
            ['id' => 'wp_1', 'code' => 'WP100', 'name' => 'Shubh Starter', 'amountInr' => 100, 'bonusInr' => 0, 'totalCreditInr' => 100, 'isPopular' => false, 'badgeText' => ''],
            ['id' => 'wp_2', 'code' => 'WP250', 'name' => 'Mangal Pack', 'amountInr' => 250, 'bonusInr' => 25, 'totalCreditInr' => 275, 'isPopular' => false, 'badgeText' => '+₹25 Bonus'],
            ['id' => 'wp_3', 'code' => 'WP500', 'name' => 'Kalyan Popular', 'amountInr' => 500, 'bonusInr' => 75, 'totalCreditInr' => 575, 'isPopular' => true, 'badgeText' => 'Most Popular · +₹75'],
            ['id' => 'wp_4', 'code' => 'WP1000', 'name' => 'Lakshmi Prosperity', 'amountInr' => 1000, 'bonusInr' => 200, 'totalCreditInr' => 1200, 'isPopular' => false, 'badgeText' => '20% Extra'],
            ['id' => 'wp_5', 'code' => 'WP2500', 'name' => 'Divya Supreme', 'amountInr' => 2500, 'bonusInr' => 600, 'totalCreditInr' => 3100, 'isPopular' => false, 'badgeText' => 'Maximum Value'],
        ]
    ]);
    exit();
}

if (strpos($path, 'wallet/balance') === 0) {
    echo json_encode([
        'success' => true,
        'data' => [
            'currency' => 'INR',
            'paidBalanceInr' => 100.0,
            'promoBalanceInr' => 50.0,
            'totalBalanceInr' => 150.0
        ]
    ]);
    exit();
}

if (strpos($path, 'wallet/transactions') === 0) {
    echo json_encode([
        'success' => true,
        'data' => [
            'transactions' => [
                [
                    'id' => 'tx_init_1',
                    'idempotencyKey' => 'idemp_promo_50',
                    'type' => 'CREDIT_PROMO',
                    'amountInr' => '50.00',
                    'balanceAfterInr' => '150.00',
                    'referenceType' => 'WELCOME_BONUS',
                    'description' => 'Welcome Promotional Credit (₹1/min Offer)',
                    'createdAt' => date('Y-m-d H:i:s', strtotime('-1 day'))
                ],
                [
                    'id' => 'tx_init_2',
                    'idempotencyKey' => 'idemp_paid_100',
                    'type' => 'CREDIT_PAID',
                    'amountInr' => '100.00',
                    'balanceAfterInr' => '100.00',
                    'referenceType' => 'INTRO_RECHARGE',
                    'description' => 'Introductory Consultation Balance',
                    'createdAt' => date('Y-m-d H:i:s', strtotime('-2 days'))
                ]
            ]
        ]
    ]);
    exit();
}

if (strpos($path, 'wallet/invoices') === 0) {
    echo json_encode([
        'success' => true,
        'data' => [
            [
                'id' => 'inv_init_1',
                'invoiceNumber' => 'INV-NAMH-' . date('Y') . '-001',
                'orderId' => 'ord_welcome_100',
                'customerName' => 'Devotee Customer',
                'customerGstin' => null,
                'sacCode' => '998399',
                'taxableAmountInr' => '100.00',
                'cgstInr' => '9.00',
                'sgstInr' => '9.00',
                'totalAmountInr' => '118.00',
                'issuedAt' => date('Y-m-d H:i:s', strtotime('-2 days'))
            ]
        ]
    ]);
    exit();
}

if (strpos($path, 'wallet/recharge/order') === 0 && $method === 'POST') {
    $amountInr = $body['amountInr'] ?? 500;
    $gstInr = round($amountInr * 0.18, 2);
    $totalInr = $amountInr + $gstInr;
    echo json_encode([
        'success' => true,
        'data' => [
            'gatewayOrderId' => 'order_sim_' . time(),
            'razorpayKeyId' => 'rzp_test_5d06namhastro2026',
            'amountPaise' => $totalInr * 100,
            'walletCreditInr' => $amountInr,
            'gstInr' => $gstInr,
            'customerName' => 'Devotee Customer',
            'customerEmail' => 'customer@namhastro.com',
            'customerPhone' => '+919988776655'
        ]
    ]);
    exit();
}

if (strpos($path, 'wallet/recharge/verify') === 0 && $method === 'POST') {
    echo json_encode([
        'success' => true,
        'message' => 'Payment verified and wallet credited successfully.'
    ]);
    exit();
}

// -------------------------------------------------------------
// 8. Astro Store Products & Inventory (store/products)
// -------------------------------------------------------------
if (strpos($path, 'store/categories') === 0 && $method === 'GET') {
    echo json_encode([
        'success' => true,
        'data' => [
            ['id' => 'pcat-1', 'name' => 'Rudraksha', 'slug' => 'rudraksha', 'description' => 'Authentic Nepali & Indonesian beads'],
            ['id' => 'pcat-2', 'name' => 'Gemstones', 'slug' => 'gemstones', 'description' => 'Govt Lab-certified Jyotish gemstones'],
            ['id' => 'pcat-3', 'name' => 'Gemstone Rings', 'slug' => 'gemstone-rings', 'description' => 'Pure silver & gold planetary rings'],
            ['id' => 'pcat-4', 'name' => 'Spiritual Bracelets', 'slug' => 'spiritual-bracelets', 'description' => 'Healing crystal wrist energy malas'],
            ['id' => 'pcat-5', 'name' => 'Rudraksha Mala', 'slug' => 'rudraksha-mala', 'description' => '108+1 japa & meditation malas'],
            ['id' => 'pcat-6', 'name' => 'Crystal Products', 'slug' => 'crystal-products', 'description' => 'Sphatik, amethyst & quartz pyamids'],
            ['id' => 'pcat-7', 'name' => 'Yantra', 'slug' => 'yantra', 'description' => 'Sacred copper & gold geometrical plates'],
            ['id' => 'pcat-8', 'name' => 'Kavach', 'slug' => 'kavach', 'description' => 'Protective talismans and energized pendants'],
            ['id' => 'pcat-9', 'name' => 'Puja Samagri', 'slug' => 'puja-samagri', 'description' => 'Pure cow ghee, havan herbs & gangajal'],
            ['id' => 'pcat-10', 'name' => 'Religious Idols', 'slug' => 'religious-idols', 'description' => 'Ashtadhatu & brass consecrated murtis'],
            ['id' => 'pcat-11', 'name' => 'Spiritual Books', 'slug' => 'spiritual-books', 'description' => 'Vedic scriptures & astrology classics'],
            ['id' => 'pcat-12', 'name' => 'Incense and Dhoop', 'slug' => 'incense-and-dhoop', 'description' => 'Natural organic agarbatti & guggul'],
            ['id' => 'pcat-13', 'name' => 'Brass Puja Accessories', 'slug' => 'brass-puja-accessories', 'description' => 'Panchpatra, shankha stand & thalis'],
            ['id' => 'pcat-14', 'name' => 'Diya and Lamps', 'slug' => 'diya-and-lamps', 'description' => 'Akhand jyot deepams & brass lamps'],
            ['id' => 'pcat-15', 'name' => 'Spiritual Gift Hampers', 'slug' => 'spiritual-gift-hampers', 'description' => 'Festive celebration collections'],
            ['id' => 'pcat-16', 'name' => 'Festival Products', 'slug' => 'festival-products', 'description' => 'Diwali, Navratri & seasonal essentials']
        ]
    ]);
    exit();
}

if (strpos($path, 'store/products') === 0) {
    $productsFile = $dataDir . '/store_products.json';
    $defaultProducts = [
        [
            'id' => 'prod-01',
            'name' => 'Original 5 Mukhi Nepali Rudraksha Mala (108+1 Beads)',
            'slug' => '5-mukhi-nepali-rudraksha-mala',
            'sku' => 'RUD-5M-NEP-108',
            'shortDescription' => 'Authentic, high-vibrational collector Nepal beads strung in pure silver capping. Lab certified with X-ray certificate.',
            'detailedDescription' => 'Consecrated during Pradosham at Kashi. Promotes mental focus, cardiovascular equilibrium, stress reduction, and spiritual depth.',
            'regularPricePaise' => 450000,
            'salePricePaise' => 350000,
            'stockQuantity' => 18,
            'coverImageUrl' => '/images/store-rudraksha.svg',
            'material' => 'Natural Nepali Elaeocarpus Ganitrus & 925 Pure Silver',
            'origin' => 'Nepal',
            'isFeatured' => true,
            'category' => ['name' => 'Rudraksha Mala', 'slug' => 'rudraksha-mala'],
            'rating' => 4.9,
            'reviewsCount' => 142
        ],
        [
            'id' => 'prod-02',
            'name' => 'Natural Yellow Sapphire (Pukhraj) 5.25 Carat - Ceylon Untreated',
            'slug' => 'natural-yellow-sapphire-ceylon',
            'sku' => 'GEM-PUK-CEY-525',
            'shortDescription' => '100% Natural, unheated, eye-clean Ceylon Jupiter gemstone. Complete with IGI / GTL Govt Laboratory Certificate.',
            'detailedDescription' => 'Auspicious for academic excellence, wisdom, marital harmony, and financial prosperity. Consecrated with Brihaspati Beej Mantra.',
            'regularPricePaise' => 3850000,
            'salePricePaise' => 3200000,
            'stockQuantity' => 5,
            'coverImageUrl' => '/images/store-gemstone.jpg',
            'material' => 'Natural Corundum',
            'origin' => 'Ratnapura, Sri Lanka',
            'isFeatured' => true,
            'category' => ['name' => 'Gemstones', 'slug' => 'gemstones'],
            'rating' => 4.95,
            'reviewsCount' => 64
        ],
        [
            'id' => 'prod-03',
            'name' => '24K Gold Plated Sampurna Sri Yantra Sacred Copper Plate (6x6 inch)',
            'slug' => 'sampurna-sri-yantra-gold-plated',
            'sku' => 'YAN-SRI-24K-66',
            'shortDescription' => 'Ancient geometric cosmic matrix etched on heavy copper and energized with 1,08,000 Sri Suktam chants in temple rites.',
            'detailedDescription' => 'Manifests wealth flow, removes vastu doshas, rectifies geometric disharmonies, and invites Mahalakshmi into commercial and residential spaces.',
            'regularPricePaise' => 280000,
            'salePricePaise' => 210000,
            'stockQuantity' => 25,
            'coverImageUrl' => '/images/store-yantra.svg',
            'material' => 'Pure Copper with 24K Gold Foil Electroplating',
            'origin' => 'Ujjain, India',
            'isFeatured' => true,
            'category' => ['name' => 'Yantra', 'slug' => 'yantra'],
            'rating' => 4.88,
            'reviewsCount' => 98
        ],
        [
            'id' => 'prod-04',
            'name' => 'Natural 7 Chakra Healing Crystal Energy Bracelet',
            'slug' => 'natural-7-chakra-crystal-bracelet',
            'sku' => 'BRA-7CH-NAT-01',
            'shortDescription' => 'Handcrafted alignment bracelet combining Amethyst, Lapis Lazuli, Turquoise, Green Aventurine, Tiger Eye, Carnelian & Red Jasper.',
            'detailedDescription' => 'Harmonizes biofield energy, clears emotional stagnation, and shields against psychic negativity.',
            'regularPricePaise' => 150000,
            'salePricePaise' => 99900,
            'stockQuantity' => 42,
            'coverImageUrl' => '/images/store-rudraksha.svg',
            'material' => 'Natural Grade-A Semi-Precious Minerals',
            'origin' => 'Jaipur, India',
            'isFeatured' => false,
            'category' => ['name' => 'Spiritual Bracelets', 'slug' => 'spiritual-bracelets'],
            'rating' => 4.75,
            'reviewsCount' => 215
        ],
        [
            'id' => 'prod-05',
            'name' => 'Certified Blue Sapphire (Neelam) 4.15 Carat - Ceylon Royal Blue',
            'slug' => 'natural-blue-sapphire-ceylon',
            'sku' => 'GEM-NEE-CEY-415',
            'shortDescription' => 'Exceptional natural Saturn gemstone with velvety royal blue hue. Tested for flawless astroworthy clarity and zero heat treatment.',
            'detailedDescription' => 'Bestows sudden breakthrough, disciplinary focus, leadership elevation, and shielding from Saturn malefic aspects.',
            'regularPricePaise' => 4200000,
            'salePricePaise' => 3600000,
            'stockQuantity' => 3,
            'coverImageUrl' => '/images/store-gemstone.jpg',
            'material' => 'Natural Untreated Corundum',
            'origin' => 'Sri Lanka',
            'isFeatured' => false,
            'category' => ['name' => 'Gemstones', 'slug' => 'gemstones'],
            'rating' => 4.9,
            'reviewsCount' => 39
        ],
        [
            'id' => 'prod-06',
            'name' => 'Sacred Ashtadhatu Consecrated Brass Laddu Gopal Murti',
            'slug' => 'ashtadhatu-laddu-gopal-murti',
            'sku' => 'IDL-GOP-ASH-03',
            'shortDescription' => 'Hand-carved holy idol of Baal Krishna made from traditional eight-metal alloy (Ashtadhatu). Consecrated in Vrindavan.',
            'detailedDescription' => 'Brings pure unconditional love, joyful peace, and maternal fulfillment to the household. Comes with traditional poshak and flute.',
            'regularPricePaise' => 350000,
            'salePricePaise' => 280000,
            'stockQuantity' => 15,
            'coverImageUrl' => '/images/banner-1.jpg',
            'material' => 'Ashtadhatu (8 Sacred Metals)',
            'origin' => 'Vrindavan, India',
            'isFeatured' => false,
            'category' => ['name' => 'Religious Idols', 'slug' => 'religious-idols'],
            'rating' => 4.85,
            'reviewsCount' => 77
        ]
    ];
    $products = loadJson($productsFile, $defaultProducts);

    // Stock quick adjustment endpoint: store/products/stock
    if (strpos($path, 'store/products/stock') !== false && $method === 'POST') {
        $pId = $body['id'] ?? '';
        $delta = intval($body['delta'] ?? 0);
        $newStock = isset($body['stockQuantity']) ? intval($body['stockQuantity']) : null;
        $updated = false;
        foreach ($products as &$p) {
            if ($p['id'] === $pId) {
                if ($newStock !== null) {
                    $p['stockQuantity'] = max(0, $newStock);
                } else {
                    $p['stockQuantity'] = max(0, intval($p['stockQuantity']) + $delta);
                }
                $updated = true;
                break;
            }
        }
        if ($updated) saveJson($productsFile, $products);
        echo json_encode(['success' => true, 'data' => $products]);
        exit();
    }

    // Add or Update Product
    if ($method === 'POST' || $method === 'PUT') {
        $id = $body['id'] ?? null;
        if (!empty($id)) {
            $found = false;
            foreach ($products as &$p) {
                if ($p['id'] === $id) {
                    $p = array_merge($p, $body);
                    $found = true;
                    break;
                }
            }
            if (!$found) {
                $products[] = $body;
            }
        } else {
            $newId = 'prod-' . time() . '-' . rand(10, 99);
            $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $body['name'] ?? 'product')));
            $sku = !empty($body['sku']) ? $body['sku'] : ('SKU-' . strtoupper(substr(md5(time()), 0, 8)));
            $newProduct = array_merge([
                'id' => $newId,
                'slug' => $slug,
                'sku' => $sku,
                'regularPricePaise' => intval(($body['regularPriceInr'] ?? 1000) * 100),
                'salePricePaise' => intval(($body['salePriceInr'] ?? 800) * 100),
                'stockQuantity' => intval($body['stockQuantity'] ?? 10),
                'coverImageUrl' => $body['coverImageUrl'] ?? '/images/store-rudraksha.svg',
                'rating' => 5.0,
                'reviewsCount' => 1,
                'isFeatured' => !empty($body['isFeatured'])
            ], $body);
            array_unshift($products, $newProduct);
        }
        saveJson($productsFile, $products);
        echo json_encode(['success' => true, 'message' => 'Product saved to store inventory', 'data' => $products]);
        exit();
    }

    // Delete Product
    if ($method === 'DELETE') {
        $delId = $body['id'] ?? basename($path);
        if ($delId === 'products') $delId = $_GET['id'] ?? '';
        $products = array_values(array_filter($products, function($p) use ($delId) {
            return $p['id'] !== $delId;
        }));
        saveJson($productsFile, $products);
        echo json_encode(['success' => true, 'message' => 'Product removed from store inventory', 'data' => $products]);
        exit();
    }

    echo json_encode(['success' => true, 'data' => $products]);
    exit();
}

// -------------------------------------------------------------
// 9. Puja Services & Bookings (puja/services, puja/bookings)
// -------------------------------------------------------------
if (strpos($path, 'puja/categories') === 0 && $method === 'GET') {
    echo json_encode([
        'success' => true,
        'data' => [
            ['id' => 'c1', 'name' => 'All Pujas', 'slug' => 'all', 'description' => 'Explore all sacred Vedic rituals'],
            ['id' => 'c2', 'name' => 'Maha Mrityunjaya Puja', 'slug' => 'maha-mrityunjaya-puja', 'description' => 'Health, longevity and liberation from untimely fear'],
            ['id' => 'c3', 'name' => 'Rudrabhishek', 'slug' => 'rudrabhishek', 'description' => 'Sacred bathing of Shiva Lingam with Vedic mantras'],
            ['id' => 'c4', 'name' => 'Lakshmi Ganesh Puja', 'slug' => 'lakshmi-ganesh-puja', 'description' => 'Prosperity, business growth and removal of obstacles'],
            ['id' => 'c5', 'name' => 'Satyanarayan Katha', 'slug' => 'satyanarayan-katha', 'description' => 'Traditional narrative prayer to Lord Vishnu for family harmony'],
            ['id' => 'c6', 'name' => 'Navagraha Shanti Puja', 'slug' => 'navagraha-shanti-puja', 'description' => 'Pacification of all nine planetary deities'],
            ['id' => 'c7', 'name' => 'Ganesh Puja', 'slug' => 'ganesh-puja', 'description' => 'Vighnaharta invocation before all auspicious beginnings'],
            ['id' => 'c8', 'name' => 'Hanuman Puja', 'slug' => 'hanuman-puja', 'description' => 'Strength, protection and courage against negative influences'],
            ['id' => 'c9', 'name' => 'Durga Puja', 'slug' => 'durga-puja', 'description' => 'Shakti invocation for triumph over obstacles and spiritual energy'],
            ['id' => 'c10', 'name' => 'Saraswati Puja', 'slug' => 'saraswati-puja', 'description' => 'Knowledge, arts, education and academic success'],
            ['id' => 'c11', 'name' => 'Vishnu Puja', 'slug' => 'vishnu-puja', 'description' => 'Peace, preservation and virtue in domestic life'],
            ['id' => 'c12', 'name' => 'Shiva Puja', 'slug' => 'shiva-puja', 'description' => 'Pradosham and Shivaratri deep meditation rites'],
            ['id' => 'c13', 'name' => 'Pitra Shanti Puja', 'slug' => 'pitra-shanti-puja', 'description' => 'Ancestral peace and resolution of Pitra Dosha'],
            ['id' => 'c14', 'name' => 'Traditional Manglik Shanti', 'slug' => 'traditional-manglik-shanti-puja', 'description' => 'Vedic pacification for marital bliss'],
            ['id' => 'c15', 'name' => 'Traditional Kaal Sarp Shanti', 'slug' => 'traditional-kaal-sarp-shanti-puja', 'description' => 'Rahu-Ketu planetary alignment pacification'],
            ['id' => 'c16', 'name' => 'Griha Pravesh', 'slug' => 'griha-pravesh', 'description' => 'Auspicious housewarming and Vastu Shanti homa'],
            ['id' => 'c17', 'name' => 'Business Opening Puja', 'slug' => 'business-opening-puja', 'description' => 'Commercial enterprise invocation with Kubera rites']
        ]
    ]);
    exit();
}

if (strpos($path, 'puja/services') === 0) {
    $servicesFile = $dataDir . '/puja_services.json';
    $defaultServices = [
        [
            'id' => 'srv-01',
            'name' => 'Kashi Vishwanath Maha Rudrabhishek with Bilva Patra',
            'slug' => 'kashi-vishwanath-rudrabhishek',
            'shortDescription' => 'Sacred abhishekam of Shiva Lingam performed with holy Ganga jal, panchamrit, and 1008 bilva leaves.',
            'detailedDescription' => 'Conducted directly at sacred Varanasi with verified Vedic Acharyas. Includes live video broadcast, personalized gotra sankalp recitation, and direct courier dispatch of consecrated Rudraksha prasad, dry fruits, and sacred bhasma.',
            'primaryDeity' => 'Lord Shiva',
            'durationMinutes' => 90,
            'regularPricePaise' => 450000,
            'discountedPricePaise' => 310000,
            'coverImageUrl' => '/images/puja-rudrabhishek.svg',
            'benefits' => ['Eliminates negative planetary influences', 'Imparts mental tranquility and inner peace', 'Promotes physical vitality and longevity'],
            'temple' => ['name' => 'Kashi Vishwanath Temple', 'city' => 'Varanasi', 'state' => 'Uttar Pradesh'],
            'category' => ['name' => 'Rudrabhishek', 'slug' => 'rudrabhishek'],
            'packages' => [
                ['id' => 'p1', 'packageName' => 'Individual Devotee Sankalp', 'pricePaise' => 310000, 'description' => 'Single devotee name and gotra sankalp with personal prasad box', 'maxParticipants' => 1],
                ['id' => 'p2', 'packageName' => 'Family Welfare Abhishekam', 'pricePaise' => 510000, 'description' => 'Includes up to 6 family members with live HD broadcast access', 'maxParticipants' => 6]
            ],
            'addOns' => [
                ['id' => 'a1', 'name' => 'Energized 5 Mukhi Rudraksha Bead', 'pricePaise' => 50000, 'description' => 'Consecrated during final aarti and dispatched in prasad box']
            ]
        ],
        [
            'id' => 'srv-02',
            'name' => 'Maha Mrityunjaya Jaap & Ayushya Homa (11,000 Chants)',
            'slug' => 'maha-mrityunjaya-jaap',
            'shortDescription' => 'Powerful life-affirming ritual to overcome severe health crisis, planetary threats, and prolong vitality.',
            'detailedDescription' => 'Conducted by 5 learned Vedic Brahmins chanting the sacred Triyambakam mantra with continuous havan ahutis of amrita herbs and pure cow ghee.',
            'primaryDeity' => 'Mahakaal Shiva',
            'durationMinutes' => 120,
            'regularPricePaise' => 1250000,
            'discountedPricePaise' => 910000,
            'coverImageUrl' => '/images/puja-mrityunjay.svg',
            'benefits' => ['Shields against accidental threats & chronic ailments', 'Removes Markesh and severe Rahu/Shani doshas', 'Infuses renewed prana energy in sick family members'],
            'temple' => ['name' => 'Mahakaleshwar Jyotirlinga', 'city' => 'Ujjain', 'state' => 'Madhya Pradesh'],
            'category' => ['name' => 'Maha Mrityunjaya Puja', 'slug' => 'maha-mrityunjaya-puja'],
            'packages' => [
                ['id' => 'p4', 'packageName' => 'Laghu Mrityunjaya (5 Brahmins)', 'pricePaise' => 910000, 'description' => '11,000 chants with 108 ahuti samput havan', 'maxParticipants' => 4],
                ['id' => 'p5', 'packageName' => 'Sampurna Mahayagya (11 Brahmins)', 'pricePaise' => 2100000, 'description' => '21,000 chants with energized Mrityunjaya copper yantra dispatch', 'maxParticipants' => 8]
            ],
            'addOns' => [
                ['id' => 'a3', 'name' => 'Energized Mahamrityunjaya Kavach', 'pricePaise' => 110000, 'description' => 'Silver consecrated protective talisman']
            ]
        ],
        [
            'id' => 'srv-03',
            'name' => 'Sampoorna Mahalakshmi & Kubera Dhan Samriddhi Puja',
            'slug' => 'lakshmi-ganesh-puja',
            'shortDescription' => 'Specialized Vedic prosperity ritual for business growth, clearing debts, and unblocking stagnant revenue.',
            'detailedDescription' => 'Invokes Devi Mahalakshmi and Lord Kubera with lotus seed garlands, panchamrita, and Vedic Sri Suktam and Kanakadhara Stotram recitations.',
            'primaryDeity' => 'Goddess Mahalakshmi & Lord Kubera',
            'durationMinutes' => 75,
            'regularPricePaise' => 500000,
            'discountedPricePaise' => 310000,
            'coverImageUrl' => '/images/puja-lakshmi.svg',
            'benefits' => ['Removal of business blocks & stagnation', 'Attracts financial growth and prosperity', 'Clears debt burdens and stabilizes assets'],
            'temple' => ['name' => 'Mahalakshmi Temple', 'city' => 'Kolhapur', 'state' => 'Maharashtra'],
            'category' => ['name' => 'Lakshmi Ganesh Puja', 'slug' => 'lakshmi-ganesh-puja'],
            'packages' => [
                ['id' => 'p6', 'packageName' => 'Standard Sri Suktam Puja', 'pricePaise' => 310000, 'description' => 'Sri Suktam recitation with lotus offering', 'maxParticipants' => 3],
                ['id' => 'p7', 'packageName' => 'Sampoorna Kubera Lakshmi Homa', 'pricePaise' => 510000, 'description' => '108 Ahutis of pure cow ghee with energized Gomati Chakra prasad', 'maxParticipants' => 6]
            ],
            'addOns' => [
                ['id' => 'a4', 'name' => '11 Consecrated Gomati Chakras', 'pricePaise' => 75000, 'description' => 'Blessed for business cash box and home vault']
            ]
        ]
    ];
    $services = loadJson($servicesFile, $defaultServices);

    if ($method === 'POST' || $method === 'PUT') {
        $id = $body['id'] ?? null;
        if (!empty($id)) {
            $found = false;
            foreach ($services as &$s) {
                if ($s['id'] === $id) {
                    $s = array_merge($s, $body);
                    $found = true;
                    break;
                }
            }
            if (!$found) $services[] = $body;
        } else {
            $newId = 'srv-' . time() . '-' . rand(10, 99);
            $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $body['name'] ?? 'puja-service')));
            $newService = array_merge([
                'id' => $newId,
                'slug' => $slug,
                'durationMinutes' => intval($body['durationMinutes'] ?? 60),
                'regularPricePaise' => intval(($body['regularPriceInr'] ?? 3000) * 100),
                'discountedPricePaise' => intval(($body['discountedPriceInr'] ?? 2100) * 100),
                'coverImageUrl' => $body['coverImageUrl'] ?? '/images/puja-rudrabhishek.svg',
                'primaryDeity' => $body['primaryDeity'] ?? 'Lord Shiva',
                'benefits' => !empty($body['benefits']) ? (is_array($body['benefits']) ? $body['benefits'] : explode(',', $body['benefits'])) : ['Peace & Auspiciousness', 'Planetary Pacification'],
                'temple' => [
                    'name' => $body['templeName'] ?? 'Varanasi Sanctum',
                    'city' => $body['city'] ?? 'Varanasi',
                    'state' => $body['state'] ?? 'Uttar Pradesh'
                ],
                'packages' => [
                    ['id' => 'pkg-1', 'packageName' => 'Individual Devotee Sankalp', 'pricePaise' => intval(($body['discountedPriceInr'] ?? 2100) * 100), 'description' => 'Devotee sankalp with consecrated prasad box', 'maxParticipants' => 1]
                ]
            ], $body);
            array_unshift($services, $newService);
        }
        saveJson($servicesFile, $services);
        echo json_encode(['success' => true, 'message' => 'Puja service saved to catalog', 'data' => ['items' => $services]]);
        exit();
    }

    if ($method === 'DELETE') {
        $delId = $body['id'] ?? basename($path);
        if ($delId === 'services') $delId = $_GET['id'] ?? '';
        $services = array_values(array_filter($services, function($s) use ($delId) {
            return $s['id'] !== $delId;
        }));
        saveJson($servicesFile, $services);
        echo json_encode(['success' => true, 'message' => 'Puja service deleted', 'data' => ['items' => $services]]);
        exit();
    }

    echo json_encode(['success' => true, 'data' => ['items' => $services]]);
    exit();
}

// Devotee Puja Bookings (puja/bookings)
if (strpos($path, 'puja/bookings') === 0) {
    $bookingsFile = $dataDir . '/puja_bookings.json';
    $defaultBookings = [
        [
            'id' => 'pb_101',
            'bookingNumber' => 'NA-PB-20261129-4821',
            'devoteeName' => 'Tarun Dhiman',
            'phone' => '+916398698916',
            'pujaServiceName' => 'Kashi Vishwanath Maha Rudrabhishek with Bilva Patra',
            'pujaServiceId' => 'srv-01',
            'scheduledDate' => date('Y-m-d', strtotime('+1 day')),
            'timeSlot' => '08:00 AM - 09:30 AM',
            'gotra' => 'Kashyap',
            'rashi' => 'Mesh (Aries)',
            'nakshatra' => 'Ashwini',
            'mode' => 'ONLINE_LIVE',
            'panditAssigned' => 'Acharya Ramanand Shastri',
            'amountInr' => '3,100.00',
            'status' => 'CONFIRMED',
            'createdAt' => date('c')
        ],
        [
            'id' => 'pb_102',
            'bookingNumber' => 'NA-PB-20261128-1920',
            'devoteeName' => 'Meera Krishnan',
            'phone' => '+919845012345',
            'pujaServiceName' => 'Sampoorna Mahalakshmi & Kubera Dhan Samriddhi Puja',
            'pujaServiceId' => 'srv-03',
            'scheduledDate' => date('Y-m-d', strtotime('+3 days')),
            'timeSlot' => '10:00 AM - 11:30 AM',
            'gotra' => 'Bharadwaj',
            'rashi' => 'Vrishabha (Taurus)',
            'nakshatra' => 'Rohini',
            'mode' => 'TEMPLE_VISIT',
            'panditAssigned' => 'Pandit Devendra Joshi',
            'amountInr' => '3,100.00',
            'status' => 'PANDIT_ASSIGNED',
            'createdAt' => date('c', strtotime('-1 day'))
        ]
    ];
    $bookings = loadJson($bookingsFile, $defaultBookings);

    if ($method === 'POST') {
        $newBooking = array_merge([
            'id' => 'pb_' . time(),
            'bookingNumber' => 'NA-PB-' . date('Ymd') . '-' . rand(1000, 9999),
            'status' => 'CONFIRMED',
            'createdAt' => date('c')
        ], $body);
        array_unshift($bookings, $newBooking);
        saveJson($bookingsFile, $bookings);
        echo json_encode(['success' => true, 'message' => 'Puja booking created successfully', 'data' => $newBooking, 'bookings' => $bookings]);
        exit();
    }

    if ($method === 'PUT' || $method === 'PATCH') {
        $bId = $body['id'] ?? '';
        foreach ($bookings as &$b) {
            if ($b['id'] === $bId) {
                $b = array_merge($b, $body);
                break;
            }
        }
        saveJson($bookingsFile, $bookings);
        echo json_encode(['success' => true, 'message' => 'Puja booking updated', 'bookings' => $bookings]);
        exit();
    }

    echo json_encode(['success' => true, 'data' => $bookings, 'bookings' => $bookings]);
    exit();
}

// Default fallback
echo json_encode([
    'success' => true,
    'message' => 'NAMH ASTRO API Engine Active',
    'endpoint' => $path
]);
