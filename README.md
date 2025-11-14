

# Online News Portal

A full-stack, role-based web application for managing and consuming news. Built with a **Spring Boot** backend and a responsive **Bootstrap** frontend, it allows reporters to submit articles, admins to review and publish them, and users to read and comment on published news.

---

## 🚀 Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Backend** | Spring Boot 3.x (Java 21) |
| **Frontend** | HTML5, CSS3, JavaScript (ES6), Bootstrap 5.3 |
| **Database** | MySQL 8.0+ |
| **ORM** | Spring Data JPA (Hibernate) |
| **Server** | Embedded Tomcat |
| **Build Tool** | Maven |

---

## ✨ Key Features

### 👥 Multi-Role Authentication
- Secure login and registration for **Users**, **News Reporters**, and **Admins**.

### 📰 News Management
- **Reporters**: Create, submit, and manage articles. Articles require admin approval.
- **Admins**: Review, approve, or reject submitted articles. Manage categories, users, and reporters.
- **Users**: Browse and read all published news articles.

### 💬 Engagement
- Users can post comments on published articles.

### 🎨 User Experience
- Fully responsive design that works on all device sizes.
- Categorized news browsing (Politics, Sports, Technology, etc.).



## 🛠️ Installation & Setup

### Prerequisites
- **Java 21** or later
- **MySQL 8.0** or later
- **Maven 3.6** or later
- A modern web browser

### Steps to Run

1.  **Clone the Repository**
    ```bash
    git clone <your-repository-url>
    cd online-news-portal
    ```

2.  **Database Configuration**
    - Create a new MySQL database named `news_portal` (or your preferred name).
    - Update the `src/main/resources/application.properties` file with your database credentials:
    ```properties
    spring.datasource.url=jdbc:mysql://localhost:3306/news_portal
    spring.datasource.username=your_mysql_username
    spring.datasource.password=your_mysql_password
    
    # JPA/Hibernate Properties
    spring.jpa.hibernate.ddl-auto=update
    spring.jpa.show-sql=true
    spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect
    ```

3.  **Build and Run the Application**
    ```bash
    # Navigate to the project root and run
    mvn spring-boot:run
    ```
    The application will start on `http://localhost:8080`.

4.  **Access the Application**
    - **Home/User View**: http://localhost:8080
    - **Login/Register**: http://localhost:8080/login
    - *After logging in, you will be redirected to your role-specific dashboard.*

---

## 👨‍💻 Default Roles & Access

You will need to create initial users via the registration page or directly in the database.

| Role | Dashboard Access | Key Permissions |
| :--- | :--- | :--- |
| **User** | `/user/dashboard` | View published news, comment on articles. |
| **Reporter** | `/reporter/dashboard` | Submit, edit, and delete their own articles; view approval status. |
| **Admin** | `/admin/dashboard` | Approve/reject articles, manage all categories, users, and reporters. |

---

## 🧪 Testing the Application

1.  **Register** as a **Reporter** and submit a news article. Its status will be `Pending`.
2.  **Log in** as an **Admin**, go to the dashboard, and **Approve** the submitted article.
3.  **Log out** and, as a **User**, you will now see the article published on the home page and be able to comment on it.

---

## 🚀 API Endpoints (Overview)

The Spring Boot application exposes a RESTful API. Key endpoints include:

| Endpoint | Method | Description | Access |
| :--- | :--- | :--- | :--- |
| `/api/auth/signup` | POST | User registration | Public |
| `/api/auth/login` | POST | User login | Public |
| `/api/news` | GET | Get all published news | Public |
| `/api/news` | POST | Submit a new article | Reporter |
| `/api/admin/news/{id}` | PUT | Approve/Reject an article | Admin |
| `/api/categories` | GET, POST, PUT, DELETE | Manage categories | Admin |

---

## 🔮 Future Enhancements

- **JWT Authentication** for stateless, secure sessions.
- **File Upload** for article images instead of using URLs.
- **Search Functionality** to find articles by keywords.
- **Email Notifications** to reporters upon article approval/rejection.
- **Multi-admin Approval Workflow** for better editorial control.

---


