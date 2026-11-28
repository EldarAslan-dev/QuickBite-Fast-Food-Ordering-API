# QuickBite

.NET 10 Web API, EF Core 10 və SQL Server. Anonim istifadəçilər aktiv menyunu görə bilər. Customer sifariş yaradır və öz sifarişlərini izləyir. Admin menyunu, sifariş statuslarını və satış hesabatlarını idarə edir.

## Lokal işə salma

1. .NET 10 SDK və SQL Server/LocalDB quraşdırın. Repository kökündə `dotnet restore` işlədin.
2. API konfiqurasiyasını User Secrets vasitəsilə təyin edin. JWT açarı ən azı 32 simvolluq təsadüfi dəyər olmalıdır.

   ```powershell
   dotnet user-secrets set 'ConnectionStrings:QuickBite' 'Data Source=(localdb)\MSSQLLocalDB;Initial Catalog=QuickBite;Integrated Security=True;Encrypt=True;TrustServerCertificate=False' --project Api
   dotnet user-secrets set 'Jwt:Key' '<random-secret>' --project Api
   dotnet user-secrets set 'Admin:Email' '<admin-email>' --project Api
   dotnet user-secrets set 'Admin:Password' '<admin-password>' --project Api
   ```

   Environment variable adları `ConnectionStrings__QuickBite`, `Jwt__Key`, `Admin__Email`, `Admin__Password` və istəyə görə `Admin__FullName`-dir. Admin konfiqurasiyası aktivdirsə, hesab tətbiq ilk dəfə işə düşəndə yaradılır.

3. Migration tətbiq edin və API-ni başladın.

   ```powershell
   $env:ASPNETCORE_ENVIRONMENT = 'Development'
   dotnet tool restore
   dotnet ef database update --project Api
   dotnet run --project Api --urls http://localhost:5080
   ```

## İstifadə

- Scalar: `http://localhost:5080/scalar/v1`. Postman import üçün `http://localhost:5080/openapi/v1.json`.
- `POST /api/auth/register` Customer yaradır. `POST /api/auth/login` access token qaytarır. Qorunan sorğulara `Authorization: Bearer <token>` əlavə edin.
- Menyu üçün `/api/categories`, `/api/products?categoryId=...` və `/api/ingredients`. Admin `PUT /api/products/{id}/ingredients` ilə məhsulun tərkibini təyin edir. Menyu obyektlərində `DELETE` deaktiv edir.
- `POST /api/orders` sifariş yaradır. Delivery üçün ünvan məcburidir. `GET /api/orders/my` Customer tarixçəsini, `GET /api/orders` Admin tarixçəsini göstərir. Detal üçün `GET /api/orders/{id}`.
- Status və ləğv sorğusunda əvvəlki cavabdakı `rowVersion` dəyərini göndərin. `409` cavabında sifarişi yenidən oxuyun.
- Admin hesabatları `/api/reports/sales` və `/api/reports/top-products`. Tarix aralığında `from` daxildir, `to` xaricdir. ISO 8601 formatından istifadə edin.

`QuickBite.http` başlamaq üçün sorğu nümunələrini ehtiva edir. Qiymətlər AZN-lədir. Endirim və yekun məbləğ iki onluq rəqəmə `MidpointRounding.AwayFromZero` ilə yuvarlaqlaşdırılır.

## Yoxlama

```powershell
dotnet build
dotnet ef migrations has-pending-model-changes --project Api
```

## React frontend

Node.js 22.12+ və npm lazımdır. API və Vite üçün ayrı terminallar açın.

```powershell
# 1-ci terminal, repository kökü
$env:ASPNETCORE_ENVIRONMENT = 'Development'
dotnet run --project Api --no-launch-profile --urls http://localhost:53553
```

```powershell
# 2-ci terminal, repository kökü
cd Client
npm install
npm run dev
```

Vite-ın göstərdiyi URL-i açın. Development proxy standart olaraq `http://localhost:53553` ünvanına yönləndirir. Fərqli API portu üçün `Client/.env.example` əsasında `Client/.env.local` yaradıb `API_PROXY_TARGET` dəyərini dəyişin. Admin rolunda daxil olduqda `/admin` açılır. Boş bazada kateqoriya və məhsulları admin panelindən yaradın. Session tokeni yaddaşda qalır və səhifə yenilənəndə təkrar giriş tələb olunur.

```powershell
cd Client
npm run lint
npm run typecheck
npm run build
```

### İstehsal mühiti

`npm run build` nəticəsində yaranan `Client/dist` qovluğunu HTTPS virtual host-da yayımlayın. `VITE_API_BASE_URL=/api` ilə frontend və API eyni origin-dən işləyir. Aşağıdakı Nginx blokları API prefiksini qoruyur və dərin React Router ünvanlarında SPA sənədini qaytarır.

```nginx
root /srv/quickbite/client/dist;
location /api/ {
    proxy_pass http://quickbite_api;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
}
location / {
    try_files $uri $uri/ /index.html;
}
```

`quickbite_api` ünvanını ASP.NET Core xidmətinə yönəldin və API sirrlərini host konfiqurasiyasında saxlayın. Dəstəklənən məlumatlar mövcud API müqaviləsindən gəlir. Admin sifarişlərində müştərinin ID-si göstərilir və satış hesabatı API-nin verdiyi aqreqatlardan qurulur.

### Vizual mənbələr

Yerli WebP fotoşəkilləri [Unsplash License](https://unsplash.com/license) ilə istifadə olunur. [Burger, Jonathan Borba](https://unsplash.com/photos/a-cheeseburger-with-bacon-and-lettuce-on-a-black-background-uQNz5RLIRLA), [kartof fri, Richard Bell](https://unsplash.com/photos/a-pile-of-french-fries-01Cym9NFY0s), [kola, David Villasana](https://unsplash.com/photos/a-shot-glass-filled-with-ice-and-cola-qEsRByEYlVc), [burger və fri, Alonso Reyes](https://unsplash.com/photos/a-hamburger-and-french-fries-on-a-cutting-board-jISsc_9-DyI). Inter üçün SIL Open Font License faylı `Client/public/fonts` daxilindədir.
