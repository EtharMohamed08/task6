// 1.
//CREATE DATABASE store; USE
//     store;
// CREATE TABLE u_suppliers(
//     SupplierID INT PRIMARY KEY AUTO_INCREMENT,
//     SupplierName VARCHAR(100),
//     ContactNumber VARCHAR(100)
// ); CREATE TABLE u_products(
//     ProductID INT PRIMARY KEY AUTO_INCREMENT,
//     ProductName VARCHAR(100),
//     Price DECIMAL(10, 2),
//     StockQuantity INT,
//     SupplierID INT
// ); CREATE TABLE u_sales(
//     SaleID INT PRIMARY KEY AUTO_INCREMENT,
//     ProductID INT,
//     QuantitySold INT,
//     SaleDate DATE
// )
// ALTER TABLE u_sales
// ADD CONSTRAINT fk_sales
// FOREIGN KEY (ProductID)
// REFERENCES u_products(ProductID);

// ALTER TABLE u_products
// ADD CONSTRAINT fk_suppliers
// FOREIGN KEY (SupplierID)
// REFERENCES u_suppliers(SupplierID);

//2. ALTER TABLE u_products ADD Category VARCHAR(100);

// 3.ALTER TABLE u_products DROP Category;

//4. ALTER TABLE u_suppliers MODIFY ContactNumber VARCHAR(15);

//5.ALTER TABLE u_products MODIFY ProductName VARCHAR(100) NOT NULL;
import express from "express"
import mysql from "mysql2"
const app=express()
app.use(express.json())
const connection = mysql.createConnection({
    host: "localhost",
    port: 3306,
    user: "root",
    password: "",
    database: "store"
})

connection.connect((err)=>{
    if(err){
        console.log("db not connect")
    }else{
        console.log("db  connect")
    }
})
//6.a
app.post("/addsupplier",(req,res)=>{
    const {SupplierName,ContactNumber}=req.body
    const sql=`INSERT INTO u_suppliers (SupplierName,ContactNumber) VALUES ('${SupplierName}','${ContactNumber}')  `
    connection.query(sql,(err,result)=>{
        if(err){
            return res.status(500).json({
                error:err,
                stack:err
            })
        }if(result.affectedRows>0){
            return res.status(200).json({
                message:"add suppliers success",
                result
            })
        } else{
            return res.status(404).json({
                error:"can not add suppliers",
                stack:err
            })
        }
    })
})
//6.b
app.post("/addproduct",(req,res)=>{
    const{SupplierName,ProductName,Price,StockQuantity}=req.body;
    const searchid=`SELECT * FROM u_suppliers WHERE SupplierName=? `
    connection.query(searchid,[SupplierName],(err,result)=>{
          if (err) {
            return res.status(500).json({ error: err });
        }

        if (result.length === 0) {
            return res.status(400).json({ message: "Supplier not found" });
        }
        console.log(result)
        const supplier=result.find(item=>item.SupplierName===SupplierName)
            const supplierId = supplier.SupplierID;
                const queryproduct=`INSERT INTO u_products (ProductName, Price, StockQuantity, SupplierID)
            VALUES (?, ?, ?, ?)`
    connection.query(queryproduct, [ProductName, Price, StockQuantity, supplierId],(err,result)=>{
           if(err){
            return res.status(500).json({
                error:err,
                stack:err
            })
        }if(result.affectedRows>0){
            return res.status(200).json({
                message:"add products success",
                result
            })
        } else{
            return res.status(404).json({
                error:"can not add products",
                stack:err
            })
        }

    })

       
    }) 


})
//6.c
app.post("/addsale", (req, res) => {
    const { ProductName, QuantitySold, SaleDate } = req.body;

    const getProduct = `
        SELECT * FROM u_products WHERE ProductName = ?
    `;

    connection.query(getProduct, [ProductName], (err, result) => {
        if (err || result.length === 0)
            return res.status(400).json({ error: "Product not found" });
const product = result.find(item => item.ProductName === ProductName);
const productId = product.ProductID;


        const insertSale = `
            INSERT INTO u_sales (ProductID, QuantitySold, SaleDate)
            VALUES (?, ?, ?)
        `;

        connection.query(
            insertSale,
            [productId, QuantitySold, SaleDate],
            (err, data) => {
                if (err) return res.status(500).json(err);
                res.json({ message: "Sale added", data });
            }
        );
    });
});
//7
app.patch("/updateprice", (req, res) => {
    let { ProductName, Price } = req.body;  

    const updatequery = "UPDATE u_products SET Price = ? WHERE ProductName = ?";

    connection.query(updatequery, [Price, ProductName], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err });
        }

        if (result.affectedRows > 0) {
            return res.status(200).json({
                message: "Product price updated successfully",
                result
            });
        } else {
            return res.status(404).json({
                error: "Product not found or price not changed"
            });
        }
    });
});
//8
app.delete("/deleteproduct", (req, res) => {
    let { ProductName} = req.body;

    const deletequery = `DELETE FROM u_products WHERE ProductName = ?`;

    connection.query(deletequery, [ProductName], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err });
        }

        if (result.affectedRows > 0) {
            return res.status(200).json({
                message: "Product delete successfully",
                result
            });
        } else {
            return res.status(404).json({
                error: "Product not found or price not delete"
            });
        }
    });
});
//9
app.get("/retriveproduct",(req,res)=>{
    const retrivequery=`SELECT  p.ProductName,SUM(s.QuantitySold) as totalQuantity 
    FROM u_products p LEFT JOIN u_sales s
    ON p.ProductID = s.ProductID
    GROUP BY p.ProductName
    `
    connection.query(retrivequery,(err,result)=>{
             if (err) {
            return res.status(500).json({ error: err });
        }

        if (result.length > 0) {
            return res.status(200).json({
                message: "Product with QuantitySold retrive successfully",
                result
            });
        } else {
            return res.status(404).json({
                error: "Product with QuantitySold can not retrive"
            });
        }

    })
})
//10
app.get("/maxstockt",(req,res)=>{
    const maxquery=`SELECT ProductName,MAX(p.StockQuantity) as max_stock 
    FROM u_products p 
    `
    connection.query(maxquery,(err,result)=>{
             if (err) {
            return res.status(500).json({ error: err });
        }

        if (result.length > 0) {
            return res.status(200).json({
                message: "max stock retrive successfully",
                result
            });
        } else {
            return res.status(404).json({
                error: "max stock can not retrive"
            });
        }

    })
})
//11
app.get("/startwithF",(req,res)=>{
    const startwithFquery=`
SELECT s.*
FROM u_suppliers s
WHERE s.SupplierName LIKE "F%"
    `
    connection.query(startwithFquery,(err,result)=>{
             if (err) {
            return res.status(500).json({ error: err });
        }

        if (result.length > 0) {
            return res.status(200).json({
                message: "supplier start with F retrive successfully",
                result
            });
        } else {
            return res.status(404).json({
                error: "supplier start with F can not retrive"
            });
        }

    })
})
//12
app.get("/neversold",(req,res)=>{
    const neversoldquery=`
SELECT p.*
FROM u_products p
LEFT JOIN u_sales s ON p.ProductID = s.ProductID
WHERE s.ProductID IS NULL
    `
    connection.query(neversoldquery,(err,result)=>{
             if (err) {
            return res.status(500).json({ error: err });
        }

        if (result.length > 0) {
            return res.status(200).json({
                message: "product with never sold retrive successfully",
                result
            });
        } else {
            return res.status(404).json({
                error: "product with never sold can not retrive"
            });
        }

    })
})
//13
app.get("/allsales", (req, res) => {
    const allsalesquery = `
        SELECT s.SaleID, p.ProductName, s.QuantitySold, s.SaleDate
        FROM u_sales s
        JOIN u_products p ON s.ProductID = p.ProductID
    `;

    connection.query(allsalesquery, (err, result) => {
        if (err) return res.status(500).json({ error: err });

        if (result.length > 0) {
            res.status(200).json({
                message: "All sales with product name and sale date retrieved successfully",
                result
            });
        } else {
            res.status(404).json({
                error: "No sales found"
            });
        }
    });
});

// 14.
// CREATE USER 'store_manager'@'localhost' IDENTIFIED BY 'ethar12345';
// GRANT SELECT, INSERT, UPDATE ON store.* TO 'store_manager'@'localhost';
// FLUSH PRIVILEGES;
// 15.
// REVOKE UPDATE ON store.* FROM 'store_manager'@'localhost';
// FLUSH PRIVILEGES;
// 16. 
// GRANT DELETE ON store.u_sales TO 'store_manager'@'localhost';
// FLUSH PRIVILEGES;
app.listen(3000, () => {
    console.log("Server running on port 3000");
});  

