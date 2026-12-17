# BudgetWise — Budget Tracking Website (HCI project)

Angular 22 (NgModules) + Angular Material + Chart.js + Firebase (Authentication + Realtime Database).

---

## التشغيل لأول مرة (حوالي 15 دقيقة)

### 1) افتح المشروع
1. فك الـ zip في فولدر ثابت (مثلاً `Documents\budgetwise`).
2. لو كنت عملت مشروع `budgetwise` بـ `ng new` قبل كده، امسحه أو سيبه في مكان تاني. المشروع ده بديله.
3. افتح الفولدر في VS Code، وافتح Terminal (`Ctrl + ~`) واكتب:
   ```
   npm install
   ```

### 2) جهّز Firebase (مرة واحدة بس)
1. ادخل https://console.firebase.google.com واعمل **Add project** باسم `budgetwise`. الـ Google Analytics مش لازم.
2. **Authentication** ← Get started ← **Sign-in method** ← فعّل **Email/Password** ← Save.
3. **Realtime Database** ← Create Database ← اختار أي location ← **Start in locked mode**.
4. في الـ Realtime Database افتح تاب **Rules**، امسح اللي فيه، والصق محتوى ملف `database.rules.json` اللي في المشروع، واضغط **Publish**.
5. انسخ رابط الـ database اللي ظاهر فوق في تاب **Data**، زي:
   `https://budgetwise-xxxxx-default-rtdb.firebaseio.com`
6. روح ⚙️ **Project settings** ← General وانسخ **Web API Key**.
   - لو مش ظاهر: اضغط على أيقونة `</>` (Add web app)، واعمل app بأي اسم، وانسخ `apiKey` من الكود اللي هيظهر.
7. افتح `src/environments/environment.ts` وحط القيمتين:
   ```ts
   apiKey: 'AIza....',
   databaseURL: 'https://budgetwise-xxxxx-default-rtdb.firebaseio.com',
   ```
   خلي الرابط **من غير `/` في الآخر**.

### 3) شغّل المشروع
```
ng serve -o
```
- اعمل حساب من صفحة **Create account**.
- في الـ Dashboard هتلاقي زرار **Load sample data**، بيملا الحساب ببيانات 6 شهور علشان تجرّب وتعرض بسرعة.

---

## الرفع على server (Firebase Hosting)
```
npm install -g firebase-tools
firebase login
```
1. افتح ملف `.firebaserc` وحط الـ **Project ID** بتاعك. هتلاقيه في Project settings.
2. بعدها:
   ```
   ng build
   firebase deploy
   ```
3. هيطلعلك رابط زي `https://budgetwise-xxxxx.web.app`، ده رابط الموقع اللي هتسلّمه.

---

## كل requirement موجود فين

| المطلوب | فين في الكود |
|---|---|
| UI prototype (Figma) | ملف الـ Figma (Design System + Prototype) |
| Reactive Forms + validation | `features/auth/login`, `features/auth/register` (custom validator `matchField`)، وكل الـ dialogs: `income-dialog`, `expense-dialog`, `budget-dialog` (FormArray + custom validator)، و`goal-dialog` (group validator)، و`add-amount-dialog` |
| HTTP GET / POST / PUT / DELETE | `core/services/crud.service.ts` (getAll, add, update, delete)، و`budget.service.ts`، و`auth.service.ts` |
| 5+ pages غير الـ auth | Dashboard, Income, Expenses, Budgets, Goals, Reports = **6 صفحات** |
| Components منظمة | `core/` (services, models)، و`shared/` (reusable components, pipe, directive)، و`layout/` (shell)، و`features/` (module لكل صفحة، lazy loaded) |
| Data binding | interpolation `{{ }}`، و property `[value]`، و event `(click)`، و two-way `[(month)]` |
| Directives | built-in: `*ngIf`, `*ngFor`, `[ngClass]`، وcustom: `shared/directives/budget-status.directive.ts` |
| Pipes | built-in: `date`, `number`, `async`، وcustom: `egp` و `monthLabel` في `shared/pipes/` |
| Services + Dependency Injection | `core/services/*` (`@Injectable({ providedIn: 'root' })`) وبتتعمل inject في الـ constructors |
| Running on a server | Firebase Hosting (الجزء اللي فوق) |
| Bonus: component library | **Angular Material** في `shared/shared-module.ts` |
| Registration / Login | Firebase Authentication REST، و`authGuard`، و`AuthInterceptor`، وauto-logout |
| Dashboard + charts | `features/dashboard` + `shared/components/chart` (Chart.js) |
| Budget creation | `features/budgets` (limit لكل category، والألوان: أخضر وأصفر وأحمر) |
| Expense tracking + recurring | `features/expenses` (filters، و recurring toggle، و edit/delete) |
| Income tracking | `features/income` |
| Goal setting (saving / debt) | `features/goals` |
| Reporting | `features/reports` (3 tabs: Income vs Expenses، Budget Variance، Savings Progress) |

## شكل البيانات في Firebase
```
users/{uid}/incomes/{id}   → { source, type, amount, date }
users/{uid}/expenses/{id}  → { category, description, amount, date, recurring }
users/{uid}/budgets/{YYYY-MM} → { Housing: 7000, Food: 3000, ... }
users/{uid}/goals/{id}     → { title, type, target, saved, deadline }
```
كل user بيشوف بياناته بس (الـ rules اللي في `database.rules.json`).

## هيكل المشروع
```
src/app/
  core/          models.ts, utils/finance.ts, services/, auth.guard.ts, auth.interceptor.ts
  shared/        shared-module.ts, pipes/, directives/, components/ (chart, month-picker, stat-card, empty-state, confirm-dialog)
  layout/shell/  sidebar + top bar
  features/      auth, dashboard, income, expenses, budgets, goals, reports
```

> ملاحظة: Angular 22 بيخلي الـ components تبقى `OnPush` من نفسها. علشان كده كل component هنا مكتوب فيه `changeDetection: ChangeDetectionStrategy.Eager`، وفي `main.ts` بنشغّل zone.js. ده بيخلي الشاشة تتحدث لوحدها بعد أي HTTP request، زي ما اتعلمنا في الـ labs.
