# Progress

- .NET 10 solution, JWT/BCrypt, admin seed, menyu CRUD, sifarişlər və satış hesabatları tamamlanıb.
- SQL Server migration-ları QuickBite LocalDB bazasına tətbiq edilib. EF modelində gözləyən dəyişiklik yoxdur.
- `dotnet restore` və `dotnet build` uğurludur. Build 0 xəbərdarlıq və 0 xəta ilə bitib.
- 22 xUnit testi keçib. LocalDB üzərində canlı HTTP ssenarisi Scalar/OpenAPI, rollar, sahiblik, atomiklik, snapshot, qiymət, paralel status və satış hesabatını yoxlayır.
- Native Architect, Worker, Developer, Tester və Reviewer işə cəlb edilib. Repository agent konfiqurasiyası növbəti sessiya üçün saxlanılıb.

## React frontend

- API DTO, status, rol, qiymət qaydaları və Scalar müqaviləsi araşdırılıb. Backend-ə dəyişiklik edilməyib.
- Vite/React təməli, lokal fotoşəkillər, auth, storefront və admin marşrutları qurulub.
- Playwright Chromium və təcrid edilmiş LocalDB sınaq mühiti hazırdır.

- Storefront və checkout, server qiyməti ilə sifariş təsdiqi, sifariş tarixçəsi və aktiv sifariş polling-i tamamlanıb.
- Admin CRUD, status keçidləri və 409 yeniləməsi, satış hesabatları və responsive qaranlıq rejim tamamlanıb.
- Native review nəticəsində sessiya, təkrar göndəriş, form label-ləri və dialog fokusuna düzəlişlər edilib.
- npm install, lint, typecheck və production build keçib. 17 Vitest və 2 Playwright sınağı keçib. npm audit 0 zəiflik göstərib.
- Playwright mövcud backend ilə ayrıca LocalDB bazasında çalışıb. 360/390/768/1024/1440/1920 enləri yoxlanıb və storefront/admin screenshot-ları test-results daxilində saxlanılıb.
- İşə salma, istehsal reverse proxy və vizual mənbələr README-də qeyd edilib.

## API sorğu xətaları

- Validation, autentifikasiya, konflikt və digər HTTP xətaları sabit kod, səbəb və traceId ilə ProblemDetails formatında qaytarılır.
- LocalDB HTTP ssenarisi yanlış JSON, register/login, təkrar e-poçt, məhsul və sifariş sorğularından sonra API-nin işləməyə davam etdiyini təsdiqləyir. Build və 22/22 test keçib.

- Auth servisi təkrar e-poçt və yanlış giriş üçün nəticə qaytarır. Controller 409 və 401 ProblemDetails cavablarını özü yaradır. 22 backend və 3 Playwright testi, o cümlədən eyni formada düzəliş və təkrar cəhd, keçib.

- İstifadəçinin istəyi ilə test layihələri, test paketləri, əmrləri və nəticə faylları çıxarıldı. Təmizlikdən sonra backend build, frontend lint və production build keçdi.

- Backend refaktoru: email normalizasiyası və BCrypt limiti string extension-larına, menyu və hesabat sorğuları repository qatına keçirilib. Build və müvəqqəti LocalDB üzərində qeydiyyat, menyu, sifariş və hesabat yoxlaması keçib.
