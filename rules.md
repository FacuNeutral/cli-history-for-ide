## Reglas del proyecto

* Usar TypeScript en todo el proyecto.
* Usar Node.js para el backend o runtime principal.
* Usar React + Vite + TypeScript para la interfaz visual.
* Mantener una arquitectura clara y modular.
* La estructura debe seguir **screaming architecture**.
* Cada carpeta debe comunicar su propósito sin necesidad de abrir archivos.
* Separar UI, lógica de negocio, servicios, estado y utilidades.
* Evitar componentes gigantes y lógica acoplada.
* Evitar dependencias circulares.
* Preferir composición sobre herencia.
* Mantener nombres explícitos y consistentes.
* Permitir cambios de UI con **HMR** sin reiniciar el servidor.
* Diseñar el flujo de desarrollo para que un solo comando levante todo el entorno.

## Principios de estructura

* `ui/` para la interfaz.
* `server/` para la lógica del servidor.
* `shared/` para tipos, contratos y utilidades comunes.
* `features/` para módulos de dominio bien aislados.
* `components/` solo para piezas reutilizables y pequeñas.
* `services/` para integración con APIs o procesos externos.
* `hooks/` para lógica reutilizable de React.
* `utils/` solo para funciones puras y pequeñas.

## Mantenimiento

* Cada módulo debe tener una responsabilidad principal.
* El código nuevo debe integrarse sin romper la estructura existente.
* Las dependencias deben ir de lo específico a lo general, no al revés.
* La estructura debe permitir crecer sin volverse confusa.

## Desarrollo

* El frontend debe usar Vite para habilitar HMR.
* El backend debe correr separado pero coordinado con la UI.
* Debe existir un comando simple para iniciar todo el proyecto.
* Debe existir un comando claro para reconstruir o reiniciar el entorno completo.

## Resultado esperado

Una base de proyecto limpia, escalable y fácil de entender, preparada para crecer sin caer en desorden técnico.
