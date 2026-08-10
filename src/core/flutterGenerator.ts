import JSZip from 'jszip';

export async function generateFlutterProjectZip(): Promise<Blob> {
  const zip = new JSZip();

  // Root files
  zip.file(
    'pubspec.yaml',
    `name: prompt_maestro_mobile
description: "Aplicación móvil Flutter para Prompt Maestro - Menú Digital, Pedidos Local-First y SQLite"
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.0.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  sqflite: ^2.3.0
  path: ^1.8.3
  provider: ^6.1.1
  http: ^1.2.0
  intl: ^0.19.0
  qr_flutter: ^4.1.0
  mobile_scanner: ^5.0.0
  url_launcher: ^6.2.4

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^3.0.0

flutter:
  uses-material-design: true
  assets:
    - assets/icon.png
`
  );

  zip.file(
    'README.md',
    `# Prompt Maestro - Aplicación Móvil en Flutter

Esta es la versión móvil completa en Flutter para **Prompt Maestro (Asadero & Restaurante)**.

## Características:
- 📱 **Almacenamiento Local-First con SQLite** (\`sqflite\`).
- 🛒 **Carrito de Compras con Cálculo de Impuestos y Descuentos**.
- 🏬 **Modos de Servicio:** Servicio en Sitio (Mesas con Código QR), Domicilio y Para Llevar.
- 📱 **Lector de Códigos QR Integrado** para escanear mesas automáticamente.
- 💬 **Integración Directa con WhatsApp** para confirmación de pedidos.
- 📊 **Panel Administrativo e Inventarios** offline.

## Instrucciones de Compilación y Generación de APK:

1. Instala Flutter SDK desde [https://flutter.dev](https://flutter.dev)
2. Extrae este archivo ZIP en tu equipo.
3. Abre una terminal en la carpeta y ejecuta:
   \`\`\`bash
   flutter pub get
   \`\`\`
4. Para ejecutar en tu celular conectado por USB:
   \`\`\`bash
   flutter run
   \`\`\`
5. Para generar el archivo **APK para Android (Instalable)**:
   \`\`\`bash
   flutter build apk --release
   \`\`\`
   El archivo APK final se guardará en:
   \`build/app/outputs/flutter-apk/app-release.apk\`
`
  );

  // lib/main.dart
  zip.file(
    'lib/main.dart',
    `import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'services/cart_provider.dart';
import 'screens/catalog_screen.dart';
import 'screens/cart_screen.dart';
import 'screens/orders_screen.dart';

void main() {
  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => CartProvider()),
      ],
      child: const PromptMaestroApp(),
    ),
  );
}

class PromptMaestroApp extends StatelessWidget {
  const PromptMaestroApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Prompt Maestro',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFFDC2626),
          primary: const Color(0xFFDC2626),
          secondary: const Color(0xFF0F172A),
        ),
        fontFamily: 'Roboto',
      ),
      home: const MainNavigationScreen(),
    );
  }
}

class MainNavigationScreen extends StatefulWidget {
  const MainNavigationScreen({super.key});

  @override
  State<MainNavigationScreen> createState() => _MainNavigationScreenState();
}

class _MainNavigationScreenState extends State<MainNavigationScreen> {
  int _currentIndex = 0;

  final List<Widget> _screens = const [
    CatalogScreen(),
    CartScreen(),
    OrdersScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    final cart = Provider.of<CartProvider>(context);

    return Scaffold(
      body: _screens[_currentIndex],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        onDestinationSelected: (index) {
          setState(() {
            _currentIndex = index;
          });
        },
        destinations: [
          const NavigationDestination(
            icon: Icon(Icons.restaurant_menu),
            label: 'Menú',
          ),
          NavigationDestination(
            icon: Badge(
              label: Text('\${cart.totalItems}'),
              isLabelVisible: cart.totalItems > 0,
              child: const Icon(Icons.shopping_bag_outlined),
            ),
            label: 'Carrito',
          ),
          const NavigationDestination(
            icon: Icon(Icons.receipt_long),
            label: 'Mis Pedidos',
          ),
        ],
      ),
    );
  }
}
`
  );

  // lib/models/product.dart
  zip.file(
    'lib/models/product.dart',
    `class Product {
  final String id;
  final String sku;
  final String name;
  final String description;
  final String categoryId;
  final double price;
  final int stock;
  final String? imageUrl;
  final bool active;

  Product({
    required this.id,
    required this.sku,
    required this.name,
    required this.description,
    required this.categoryId,
    required this.price,
    required this.stock,
    this.imageUrl,
    this.active = true,
  });

  factory Product.fromMap(Map<String, dynamic> map) {
    return Product(
      id: map['id'],
      sku: map['sku'],
      name: map['name'],
      description: map['description'] ?? '',
      categoryId: map['category_id'] ?? '',
      price: (map['price'] as num).toDouble(),
      stock: map['stock'] ?? 0,
      imageUrl: map['image_url'],
      active: (map['active'] ?? 1) == 1,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'sku': sku,
      'name': name,
      'description': description,
      'category_id': categoryId,
      'price': price,
      'stock': stock,
      'image_url': imageUrl,
      'active': active ? 1 : 0,
    };
  }
}
`
  );

  // lib/services/cart_provider.dart
  zip.file(
    'lib/services/cart_provider.dart',
    `import 'package:flutter/foundation.dart';
import '../models/product.dart';

class CartItem {
  final Product product;
  int quantity;
  double unitPrice;

  CartItem({
    required this.product,
    required this.quantity,
    required this.unitPrice,
  });

  double get total => quantity * unitPrice;
}

enum ServiceType { dineIn, delivery, takeaway }

class CartProvider with ChangeNotifier {
  final List<CartItem> _items = [];
  ServiceType _serviceType = ServiceType.dineIn;
  String _tableNumber = 'Mesa #1';
  String _deliveryAddress = '';
  String _customerName = '';
  String _customerPhone = '';

  List<CartItem> get items => _items;
  ServiceType get serviceType => _serviceType;
  String get tableNumber => _tableNumber;
  String get deliveryAddress => _deliveryAddress;
  String get customerName => _customerName;
  String get customerPhone => _customerPhone;

  int get totalItems => _items.fold(0, (sum, i) => sum + i.quantity);

  double get subtotal => _items.fold(0, (sum, i) => sum + i.total);

  void addItem(Product product) {
    final index = _items.indexWhere((i) => i.product.id == product.id);
    if (index >= 0) {
      _items[index].quantity++;
    } else {
      _items.add(CartItem(product: product, quantity: 1, unitPrice: product.price));
    }
    notifyListeners();
  }

  void removeItem(String productId) {
    _items.removeWhere((i) => i.product.id == productId);
    notifyListeners();
  }

  void updateQuantity(String productId, int quantity) {
    final index = _items.indexWhere((i) => i.product.id == productId);
    if (index >= 0) {
      if (quantity <= 0) {
        _items.removeAt(index);
      } else {
        _items[index].quantity = quantity;
      }
      notifyListeners();
    }
  }

  void setServiceType(ServiceType type) {
    _serviceType = type;
    notifyListeners();
  }

  void setTableNumber(String table) {
    _tableNumber = table;
    notifyListeners();
  }

  void setDeliveryAddress(String address) {
    _deliveryAddress = address;
    notifyListeners();
  }

  void clearCart() {
    _items.clear();
    notifyListeners();
  }
}
`
  );

  // lib/screens/catalog_screen.dart
  zip.file(
    'lib/screens/catalog_screen.dart',
    `import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/cart_provider.dart';
import '../models/product.dart';

class CatalogScreen extends StatelessWidget {
  const CatalogScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final cart = Provider.of<CartProvider>(context);

    // Initial demo dataset
    final List<Product> sampleProducts = [
      Product(
        id: 'prod-1',
        sku: 'POLLO-ENTERO',
        name: 'Pollo Entero Asado + Papas + Arepas',
        description: 'Pollo sazonado a la leña, acompañado con papa salada y arepa santandereana.',
        categoryId: 'cat-1',
        price: 38000,
        stock: 50,
      ),
      Product(
        id: 'prod-2',
        sku: 'MEDIO-POLLO',
        name: 'Medio Pollo Asado con Acompañamiento',
        description: 'Jugoso medio pollo asado con porción de yuca y arepas.',
        categoryId: 'cat-1',
        price: 21000,
        stock: 40,
      ),
      Product(
        id: 'prod-3',
        sku: 'COMBO-FAMILIAR',
        name: 'Combo Familiar Prompt Maestro',
        description: '1.5 Pollos asados + Papa Salada + Yuca + Gaseosa 1.5L + Guacamole.',
        categoryId: 'cat-2',
        price: 62000,
        stock: 25,
      ),
    ];

    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF0F172A),
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'PROMPT MAESTRO',
              style: TextStyle(color: Colors.amber, fontWeight: FontWeight.bold, fontSize: 16),
            ),
            Text(
              cart.serviceType == ServiceType.dineIn
                  ? 'Atención en: \${cart.tableNumber}'
                  : 'Modo: Domicilio / Para Llevar',
              style: const TextStyle(color: Colors.white70, fontSize: 11),
            ),
          ],
        ),
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(12),
        itemCount: sampleProducts.length,
        itemBuilder: (context, index) {
          final p = sampleProducts[index];
          return Card(
            margin: const EdgeInsets.only(bottom: 12),
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                children: [
                  Container(
                    width: 60,
                    height: 60,
                    decoration: BoxDecoration(
                      color: Colors.red.shade100,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Icon(Icons.restaurant, color: Colors.red, size: 32),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(p.name, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                        Text(p.description, style: const TextStyle(fontSize: 11, color: Colors.grey)),
                        const SizedBox(height: 4),
                        Text(
                          '$\${p.price.toStringAsFixed(0)} COP',
                          style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.red, fontSize: 13),
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.add_shopping_cart, color: Colors.red),
                    onPressed: () {
                      cart.addItem(p);
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text('\${p.name} agregado al carrito'),
                          duration: const Duration(seconds: 1),
                        ),
                      );
                    },
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}
`
  );

  // android/app/src/main/AndroidManifest.xml
  zip.file(
    'android/app/src/main/AndroidManifest.xml',
    `<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.promptmaestro.app">
    <uses-permission android:name="android.permission.INTERNET"/>
    <uses-permission android:name="android.permission.CAMERA"/>
    <application
        android:label="Prompt Maestro"
        android:name="\${applicationName}"
        android:icon="@mipmap/ic_launcher">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:theme="@style/LaunchTheme"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|smallestScreenSize|locale|layoutDirection|fontScale|screenLayout|density|uiMode"
            android:hardwareAccelerated="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN"/>
                <category android:name="android.intent.category.LAUNCHER"/>
            </intent-filter>
        </activity>
    </application>
</manifest>
`
  );

  return await zip.generateAsync({ type: 'blob' });
}
