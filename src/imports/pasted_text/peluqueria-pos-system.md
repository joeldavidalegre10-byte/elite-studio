Necesito diseñar e implementar un sistema de software de escritorio/web moderno, elegante y minimalista para la gestión integral de una peluquería. El sistema debe contar con un diseño visual sofisticado, soporte nativo para Modo Claro (Light Mode) y Modo Oscuro (Dark Mode), y manejar la moneda local en Guaraníes (₲). El flujo del sistema está fuertemente ligado al control de caja y la asignación de comisiones a estilistas.

🔐 1. Módulo de Autenticación (Login) y Seguridad
Credenciales iniciales por defecto:

Administrador: admin / admin

El sistema debe inicializarse con este administrador y espacio para dos usuarios cajeros estándar adicionales.

Control de Acceso Completo (Hard Gate):

Si la caja del día no ha sido habilitada en el menú de Apertura de Caja, el usuario cajero tiene el acceso completamente bloqueado al sistema de ventas (no puede operar hasta que el Admin o el encargado abra la caja).

💵 2. Módulo de Ventas (Interfaz del Cajero)
Debe ser una pantalla sumamente fluida e intuitiva con los siguientes componentes:

Buscador Dual Inteligente: Un único campo de texto que permita buscar ítems tanto escribiendo el Nombre como escaneando un Código de barras. Debe procesar ambos de forma automática.

Pestañas de Selección de Ítems: El menú de selección debe dividirse en 3 categorías bien diferenciadas:

Servicios Realizados: Al seleccionar un servicio de esta lista, el sistema obligatoriamente debe desplegar un dropdown o selector para indicar qué estilista realizó el trabajo.

Productos: Venta de productos capilares, tintes, etc. (No requieren asignación de estilista).

Artículos / Chucherías: Venta de snacks, bebidas o golosinas de mostrador.

Detalle del Carrito de Compras: Un listado visual de los servicios y productos agregados a la venta actual, mostrando cantidad, precio unitario, subtotal por ítem y el desglose de los servicios acumulados del cliente.

Cierre de Venta y Métodos de Pago: Panel de facturación que muestre el Total a Pagar en Guaraníes (₲), permitiendo procesar el pago mediante 4 modalidades:

Efectivo

Tarjeta

Transferencia bancaria

Pago Mixto: (Ej. parte en efectivo y parte con transferencia).

🕒 3. Historial de Ventas y Permisos Especiales
Visualización: Una tabla con el registro de todas las ventas concretadas en el turno actual.

Acción Crítica (Eliminar Venta): Si se requiere anular o eliminar una venta por error del cajero, el sistema debe disparar un modal de confirmación que solicite obligatoriamente el usuario y contraseña del Administrador. Sin esta autorización, el cajero no puede borrar ningún registro.

👑 4. Panel de Administración (Restringido solo para Rol: Admin)
Este módulo es completamente privado y exclusivo para el administrador. Debe contener las siguientes secciones:

💰 A. Módulo de Pagos y Comisiones (Crucial)
Al concretarse cualquier venta que incluya un servicio, los montos correspondientes se transfieren automáticamente a este módulo de liquidación.

Interfaz de Liquidación: Presenta un listado de todos los estilistas registrados.

Flujo de Clic & Detalle: Al hacer clic sobre el nombre de un estilista, se abre una vista detallada que muestra:

Historial de todos los servicios específicos que realizó.

Fechas y montos acumulados.

Un campo dinámico para que el Administrador defina o seleccione el porcentaje de ganancia/comisión que le corresponde al estilista por esos trabajos, calculando el pago final en Guaraníes al instante.

👥 B. Gestión de Usuarios y Personal
Usuarios del Sistema: Formulario para agregar, editar y listar los usuarios que pueden iniciar sesión en el software (asignándoles nombre de usuario, contraseña y rol).

Listado de Estilistas: Un registro independiente para dar de alta a los profesionales de la belleza. Nota: Estos nombres solo alimentan las listas de asignación en el módulo de ventas, no necesitan credenciales de inicio de sesión al sistema.

📊 C. Reportes de Ventas Avanzados
Filtros de Rendimiento: Reportes gráficos o tabulares de las ventas desglosadas por estilista, por tipo de pago (efectivo, tarjeta, etc.), por servicios prestados y por productos/artículos vendidos.

Secciones de Tiempo: Tres pestañas independientes para auditar la facturación total:

Ventas del Día

Ventas de la Semana

Ventas del Mes

🧼 D. Auditoría y Control de Caja
Un log o registro histórico detallado donde el administrador puede auditar minuciosamente cada Apertura y Cierre de caja (quién la abrió, con cuánto saldo inicial, a qué hora, cuánto se declaró en el arqueo de cierre y si existieron faltantes o sobrantes).

📦 5. Módulo de Inventario
Un panel centralizado para la carga, actualización y control de precios de todo lo que ofrece el negocio, dividido en:

Servicios: Registro del nombre del servicio y su costo base de mano de obra.

Productos: Control de stock, código de barras y precio de venta.

Artículos / Chucherías: Control de stock rápido para los productos de consumo menor en mostrador.

⚙️ 6. Configuración y Recuperación
Apartado de seguridad de la cuenta donde el usuario activo puede cambiar su contraseña actual.

Mecanismo para que el Administrador pueda restablecer la contraseña de cualquier cajero en caso de olvido o bloqueo.

🎨 Requerimientos de Diseño y UI/UX
Estilo: Moderno, sofisticado, limpio (estilo UI de barbería/salón premium, usando tipografías legibles y espaciados amplios).

Temas: Switch dinámico entre Modo Claro y Modo Oscuro que adapte toda la paleta de colores elegantemente (colores oscuros profundos, grises suaves y acentos dorados, bronce o monocromáticos para mantener la elegancia).

Objetivo del desarrollo: Genérame la arquitectura de la base de datos (tablas relacionales recomendadas), la estructura de archivos del proyecto y el código base inicial para la interfaz gráfica utilizando un enfoque modular y limpio.