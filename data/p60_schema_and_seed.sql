-- Arjun Sharma (Independent Consultant) : schema and synthetic seed data (SQLite / PostgreSQL / MySQL 8)

CREATE TABLE users (
  user_id VARCHAR(100) PRIMARY KEY,
  full_name VARCHAR(100),
  email VARCHAR(100),
  role VARCHAR(100)
);

CREATE TABLE clients (
  client_id VARCHAR(100) PRIMARY KEY,
  user_id VARCHAR(100) NOT NULL REFERENCES users(user_id),
  company VARCHAR(100),
  gstin VARCHAR(100)
);

CREATE TABLE invoices (
  invoice_id VARCHAR(100) PRIMARY KEY,
  client_id VARCHAR(100) NOT NULL REFERENCES clients(client_id),
  invoice_number VARCHAR(100),
  issue_date DATE,
  due_date DATE,
  status VARCHAR(100)
);

CREATE TABLE invoice_items (
  item_id VARCHAR(100) PRIMARY KEY,
  invoice_id VARCHAR(100) NOT NULL REFERENCES invoices(invoice_id),
  description VARCHAR(100),
  quantity INTEGER,
  rate_inr VARCHAR(100)
);

CREATE TABLE payments (
  payment_id VARCHAR(100) PRIMARY KEY,
  invoice_id VARCHAR(100) NOT NULL REFERENCES invoices(invoice_id),
  paid_on DATE,
  mode VARCHAR(100)
);

INSERT INTO users (user_id,full_name,email,role) VALUES ('U0001','Mira Verma','user1@example.com','client');
INSERT INTO users (user_id,full_name,email,role) VALUES ('U0002','Isha Chawla','user2@example.com','client');
INSERT INTO users (user_id,full_name,email,role) VALUES ('U0003','Meera Sethi','user3@example.com','client');
INSERT INTO users (user_id,full_name,email,role) VALUES ('U0004','Neel Fernandes','user4@example.com','client');
INSERT INTO users (user_id,full_name,email,role) VALUES ('U0005','Aarav Bose','user5@example.com','admin');
INSERT INTO users (user_id,full_name,email,role) VALUES ('U0006','Isha Shaikh','user6@example.com','client');
INSERT INTO users (user_id,full_name,email,role) VALUES ('U0007','Sana Bose','user7@example.com','client');
INSERT INTO users (user_id,full_name,email,role) VALUES ('U0008','Diya Das','user8@example.com','client');
INSERT INTO users (user_id,full_name,email,role) VALUES ('U0009','Lata Bose','user9@example.com','client');
INSERT INTO users (user_id,full_name,email,role) VALUES ('U0010','Sana Sharma','user10@example.com','client');
INSERT INTO users (user_id,full_name,email,role) VALUES ('U0011','Grace Mehta','user11@example.com','client');
INSERT INTO clients (client_id,user_id,company,gstin) VALUES ('CL0001','U0010','Client 1','XXFIC0000');
INSERT INTO clients (client_id,user_id,company,gstin) VALUES ('CL0002','U0009','Client 2','XXFIC0001');
INSERT INTO clients (client_id,user_id,company,gstin) VALUES ('CL0003','U0011','Client 3','XXFIC0002');
INSERT INTO clients (client_id,user_id,company,gstin) VALUES ('CL0004','U0002','Client 4','XXFIC0003');
INSERT INTO clients (client_id,user_id,company,gstin) VALUES ('CL0005','U0003','Client 5','XXFIC0004');
INSERT INTO clients (client_id,user_id,company,gstin) VALUES ('CL0006','U0009','Client 6','XXFIC0005');
INSERT INTO clients (client_id,user_id,company,gstin) VALUES ('CL0007','U0009','Client 7','XXFIC0006');
INSERT INTO clients (client_id,user_id,company,gstin) VALUES ('CL0008','U0002','Client 8','XXFIC0007');
INSERT INTO clients (client_id,user_id,company,gstin) VALUES ('CL0009','U0007','Client 9','XXFIC0008');
INSERT INTO clients (client_id,user_id,company,gstin) VALUES ('CL0010','U0001','Client 10','XXFIC0009');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0001','CL0005','FY26-0001','2026-07-23','2026-08-07','overdue');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0002','CL0002','FY26-0002','2026-08-02','2026-08-17','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0003','CL0005','FY26-0003','2026-08-24','2026-09-08','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0004','CL0009','FY26-0004','2026-10-07','2026-10-22','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0005','CL0004','FY26-0005','2026-08-14','2026-08-29','overdue');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0006','CL0001','FY26-0006','2026-07-13','2026-07-28','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0007','CL0006','FY26-0007','2026-10-05','2026-10-20','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0008','CL0008','FY26-0008','2026-07-08','2026-07-23','overdue');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0009','CL0008','FY26-0009','2026-08-21','2026-09-05','overdue');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0010','CL0005','FY26-0010','2026-09-04','2026-09-19','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0011','CL0006','FY26-0011','2026-10-18','2026-11-02','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0012','CL0005','FY26-0012','2026-09-16','2026-10-01','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0013','CL0004','FY26-0013','2026-07-10','2026-07-25','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0014','CL0009','FY26-0014','2026-07-02','2026-07-17','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0015','CL0007','FY26-0015','2026-08-12','2026-08-27','overdue');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0016','CL0005','FY26-0016','2026-09-06','2026-09-21','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0017','CL0005','FY26-0017','2026-11-19','2026-12-04','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0018','CL0007','FY26-0018','2026-08-04','2026-08-19','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0019','CL0002','FY26-0019','2026-11-24','2026-12-09','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0020','CL0010','FY26-0020','2026-08-25','2026-09-09','overdue');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0021','CL0004','FY26-0021','2026-10-11','2026-10-26','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0022','CL0002','FY26-0022','2026-07-09','2026-07-24','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0023','CL0006','FY26-0023','2026-07-26','2026-08-10','overdue');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0024','CL0002','FY26-0024','2026-09-09','2026-09-24','overdue');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0025','CL0002','FY26-0025','2026-08-11','2026-08-26','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0026','CL0007','FY26-0026','2026-11-08','2026-11-23','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0027','CL0004','FY26-0027','2026-11-30','2026-12-15','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0028','CL0004','FY26-0028','2026-08-01','2026-08-16','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0029','CL0001','FY26-0029','2026-08-18','2026-09-02','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0030','CL0008','FY26-0030','2026-10-11','2026-10-26','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0031','CL0003','FY26-0031','2026-09-10','2026-09-25','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0032','CL0010','FY26-0032','2026-08-24','2026-09-08','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0033','CL0010','FY26-0033','2026-08-05','2026-08-20','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0034','CL0004','FY26-0034','2026-09-05','2026-09-20','overdue');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0035','CL0010','FY26-0035','2026-09-18','2026-10-03','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0036','CL0006','FY26-0036','2026-09-10','2026-09-25','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0037','CL0006','FY26-0037','2026-10-23','2026-11-07','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0038','CL0002','FY26-0038','2026-07-30','2026-08-14','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0039','CL0003','FY26-0039','2026-10-11','2026-10-26','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0040','CL0001','FY26-0040','2026-10-07','2026-10-22','overdue');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0041','CL0008','FY26-0041','2026-08-06','2026-08-21','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0042','CL0005','FY26-0042','2026-11-23','2026-12-08','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0043','CL0010','FY26-0043','2026-07-24','2026-08-08','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0044','CL0003','FY26-0044','2026-10-25','2026-11-09','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0045','CL0006','FY26-0045','2026-10-25','2026-11-09','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0046','CL0006','FY26-0046','2026-08-16','2026-08-31','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0047','CL0004','FY26-0047','2026-08-17','2026-09-01','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0048','CL0007','FY26-0048','2026-11-05','2026-11-20','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0049','CL0001','FY26-0049','2026-07-31','2026-08-15','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0050','CL0001','FY26-0050','2026-07-10','2026-07-25','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0051','CL0010','FY26-0051','2026-07-30','2026-08-14','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0052','CL0005','FY26-0052','2026-09-20','2026-10-05','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0053','CL0001','FY26-0053','2026-07-01','2026-07-16','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0054','CL0004','FY26-0054','2026-07-02','2026-07-17','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0055','CL0007','FY26-0055','2026-11-19','2026-12-04','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0056','CL0007','FY26-0056','2026-08-07','2026-08-22','unpaid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0057','CL0001','FY26-0057','2026-07-03','2026-07-18','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0058','CL0008','FY26-0058','2026-11-26','2026-12-11','paid');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0059','CL0010','FY26-0059','2026-11-29','2026-12-14','overdue');
INSERT INTO invoices (invoice_id,client_id,invoice_number,issue_date,due_date,status) VALUES ('INV0060','CL0001','FY26-0060','2026-11-24','2026-12-09','overdue');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0001','INV0016','Market study',1,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0002','INV0043','Strategy workshop',5,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0003','INV0046','Process review',2,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0004','INV0031','Strategy workshop',6,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0005','INV0006','Market study',5,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0006','INV0047','Process review',6,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0007','INV0007','Strategy workshop',7,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0008','INV0048','Strategy workshop',1,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0009','INV0024','Process review',8,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0010','INV0014','Strategy workshop',3,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0011','INV0029','Advisory hours',1,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0012','INV0007','Process review',3,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0013','INV0055','Process review',8,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0014','INV0047','Market study',9,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0015','INV0012','Advisory hours',5,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0016','INV0021','Market study',4,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0017','INV0002','Advisory hours',3,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0018','INV0009','Strategy workshop',4,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0019','INV0039','Market study',9,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0020','INV0056','Advisory hours',1,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0021','INV0014','Advisory hours',4,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0022','INV0059','Process review',8,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0023','INV0039','Advisory hours',5,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0024','INV0011','Market study',9,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0025','INV0002','Advisory hours',9,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0026','INV0022','Market study',7,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0027','INV0060','Strategy workshop',7,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0028','INV0037','Advisory hours',2,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0029','INV0023','Strategy workshop',6,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0030','INV0008','Strategy workshop',9,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0031','INV0048','Advisory hours',10,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0032','INV0038','Market study',10,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0033','INV0041','Advisory hours',1,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0034','INV0015','Market study',3,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0035','INV0042','Market study',6,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0036','INV0033','Market study',9,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0037','INV0050','Advisory hours',9,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0038','INV0036','Advisory hours',6,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0039','INV0025','Advisory hours',3,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0040','INV0034','Process review',7,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0041','INV0056','Market study',4,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0042','INV0012','Process review',8,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0043','INV0032','Advisory hours',1,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0044','INV0051','Advisory hours',10,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0045','INV0014','Market study',1,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0046','INV0024','Market study',5,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0047','INV0002','Advisory hours',10,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0048','INV0022','Advisory hours',4,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0049','INV0004','Market study',7,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0050','INV0023','Process review',8,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0051','INV0027','Market study',9,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0052','INV0056','Advisory hours',5,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0053','INV0056','Advisory hours',1,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0054','INV0026','Process review',1,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0055','INV0018','Market study',5,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0056','INV0041','Market study',10,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0057','INV0034','Strategy workshop',10,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0058','INV0030','Advisory hours',6,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0059','INV0035','Process review',8,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0060','INV0044','Advisory hours',7,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0061','INV0008','Market study',6,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0062','INV0009','Strategy workshop',4,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0063','INV0050','Advisory hours',5,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0064','INV0047','Advisory hours',6,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0065','INV0009','Strategy workshop',6,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0066','INV0002','Strategy workshop',1,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0067','INV0044','Strategy workshop',9,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0068','INV0012','Market study',5,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0069','INV0012','Process review',6,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0070','INV0039','Advisory hours',7,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0071','INV0055','Strategy workshop',8,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0072','INV0055','Market study',8,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0073','INV0047','Advisory hours',6,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0074','INV0009','Strategy workshop',5,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0075','INV0046','Strategy workshop',7,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0076','INV0050','Advisory hours',8,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0077','INV0035','Process review',2,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0078','INV0034','Advisory hours',8,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0079','INV0058','Advisory hours',7,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0080','INV0005','Process review',1,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0081','INV0010','Process review',4,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0082','INV0036','Market study',8,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0083','INV0033','Process review',8,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0084','INV0015','Market study',7,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0085','INV0032','Process review',5,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0086','INV0023','Strategy workshop',6,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0087','INV0009','Strategy workshop',4,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0088','INV0004','Market study',2,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0089','INV0023','Strategy workshop',3,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0090','INV0029','Market study',4,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0091','INV0007','Process review',9,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0092','INV0027','Advisory hours',6,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0093','INV0015','Process review',8,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0094','INV0008','Process review',5,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0095','INV0027','Market study',7,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0096','INV0006','Advisory hours',3,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0097','INV0019','Strategy workshop',1,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0098','INV0003','Process review',10,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0099','INV0022','Process review',6,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0100','INV0011','Strategy workshop',8,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0101','INV0058','Strategy workshop',10,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0102','INV0034','Market study',9,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0103','INV0015','Market study',6,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0104','INV0034','Strategy workshop',3,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0105','INV0008','Strategy workshop',3,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0106','INV0022','Strategy workshop',2,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0107','INV0001','Process review',10,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0108','INV0036','Advisory hours',8,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0109','INV0049','Process review',4,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0110','INV0045','Strategy workshop',2,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0111','INV0046','Process review',6,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0112','INV0037','Market study',6,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0113','INV0010','Market study',7,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0114','INV0054','Market study',8,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0115','INV0023','Market study',5,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0116','INV0009','Advisory hours',10,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0117','INV0026','Advisory hours',8,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0118','INV0006','Advisory hours',8,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0119','INV0043','Process review',6,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0120','INV0046','Process review',10,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0121','INV0052','Market study',2,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0122','INV0008','Strategy workshop',3,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0123','INV0036','Process review',6,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0124','INV0012','Advisory hours',6,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0125','INV0027','Advisory hours',2,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0126','INV0011','Advisory hours',9,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0127','INV0039','Process review',1,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0128','INV0031','Strategy workshop',6,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0129','INV0038','Advisory hours',3,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0130','INV0002','Strategy workshop',9,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0131','INV0010','Market study',4,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0132','INV0001','Strategy workshop',5,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0133','INV0005','Advisory hours',5,'2500');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0134','INV0041','Process review',8,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0135','INV0029','Market study',3,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0136','INV0032','Market study',5,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0137','INV0029','Market study',4,'5000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0138','INV0042','Market study',7,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0139','INV0017','Market study',5,'12000');
INSERT INTO invoice_items (item_id,invoice_id,description,quantity,rate_inr) VALUES ('IT0140','INV0014','Market study',2,'2500');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0001','INV0057','2026-10-05','NEFT');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0002','INV0007','2026-11-29','UPI');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0003','INV0014','2026-11-15','NEFT');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0004','INV0041','2026-11-07','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0005','INV0001','2026-09-20','NEFT');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0006','INV0001','2026-10-21','UPI');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0007','INV0053','2026-07-28','NEFT');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0008','INV0056','2026-12-05','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0009','INV0016','2026-09-18','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0010','INV0050','2026-12-01','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0011','INV0039','2026-10-01','UPI');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0012','INV0024','2026-07-21','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0013','INV0047','2026-10-07','NEFT');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0014','INV0049','2026-10-11','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0015','INV0014','2026-10-06','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0016','INV0014','2026-10-12','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0017','INV0029','2026-08-01','UPI');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0018','INV0055','2026-10-09','UPI');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0019','INV0003','2026-09-22','NEFT');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0020','INV0054','2026-12-10','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0021','INV0060','2026-09-10','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0022','INV0026','2026-10-14','NEFT');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0023','INV0026','2026-09-26','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0024','INV0002','2026-11-13','NEFT');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0025','INV0039','2026-11-18','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0026','INV0018','2026-08-15','NEFT');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0027','INV0005','2026-11-05','UPI');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0028','INV0043','2026-10-06','UPI');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0029','INV0028','2026-08-02','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0030','INV0053','2026-08-31','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0031','INV0008','2026-10-20','UPI');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0032','INV0019','2026-09-24','UPI');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0033','INV0029','2026-12-09','NEFT');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0034','INV0011','2026-09-21','cheque');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0035','INV0039','2026-11-13','NEFT');
INSERT INTO payments (payment_id,invoice_id,paid_on,mode) VALUES ('PAY0036','INV0020','2026-08-19','UPI');

