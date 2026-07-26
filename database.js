"use strict";

/* =========================================================
   Mango Arty4 Mobile
   ระบบจัดเก็บข้อมูลภายในเครื่อง
========================================================= */

const MangoDB = (() => {
  const STORAGE_KEY = "mango_arty4_transactions_v1";


  /* =======================================================
     อ่านข้อมูลทั้งหมด
  ======================================================= */

  function getAllTransactions() {
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);

      if (!savedData) {
        return [];
      }

      const transactions = JSON.parse(savedData);

      if (!Array.isArray(transactions)) {
        return [];
      }

      return transactions;
    } catch (error) {
      console.error("อ่านข้อมูลไม่สำเร็จ:", error);
      return [];
    }
  }


  /* =======================================================
     บันทึกข้อมูลทั้งหมด
  ======================================================= */

  function saveAllTransactions(transactions) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(transactions)
      );

      return true;
    } catch (error) {
      console.error("บันทึกข้อมูลไม่สำเร็จ:", error);
      return false;
    }
  }


  /* =======================================================
     สร้างรหัสรายการ
  ======================================================= */

  function createTransactionId() {
    const datePart = Date.now().toString();

    const randomPart = Math.floor(
      Math.random() * 100000
    )
      .toString()
      .padStart(5, "0");

    return `${datePart}-${randomPart}`;
  }


  /* =======================================================
     ตรวจสอบและจัดรูปแบบข้อมูล
  ======================================================= */

  function normalizeTransaction(transaction) {
    return {
      id:
        transaction.id ||
        createTransactionId(),

      transactionType:
        String(
          transaction.transactionType || ""
        ).trim(),

      date:
        String(
          transaction.date || ""
        ).trim(),

      ammoCode:
        String(
          transaction.ammoCode || ""
        )
          .trim()
          .toUpperCase(),

      ammoName:
        String(
          transaction.ammoName || ""
        ).trim(),

      ammoSize:
        String(
          transaction.ammoSize || ""
        ).trim(),

      lotNumber:
        String(
          transaction.lotNumber || ""
        )
          .trim()
          .toUpperCase(),

      quantity:
        Number(
          transaction.quantity || 0
        ),

      recorderName:
        String(
          transaction.recorderName || ""
        ).trim(),

      note:
        String(
          transaction.note || ""
        ).trim(),

      createdAt:
        transaction.createdAt ||
        new Date().toISOString(),

      updatedAt:
        new Date().toISOString()
    };
  }


  /* =======================================================
     ตรวจสอบข้อมูลก่อนบันทึก
  ======================================================= */

  function validateTransaction(transaction) {
    if (
      transaction.transactionType !== "รับ" &&
      transaction.transactionType !== "จ่าย"
    ) {
      return {
        valid: false,
        message: "กรุณาเลือกประเภทรับหรือจ่าย"
      };
    }

    if (!transaction.date) {
      return {
        valid: false,
        message: "กรุณาเลือกวันที่"
      };
    }

    if (!transaction.ammoCode) {
      return {
        valid: false,
        message: "กรุณาเลือกรหัสชนิดกระสุน"
      };
    }

    if (!transaction.ammoName) {
      return {
        valid: false,
        message: "กรุณากรอกชื่อกระสุน"
      };
    }

    if (!transaction.ammoSize) {
      return {
        valid: false,
        message: "กรุณาเลือกขนาดกระสุน"
      };
    }

    if (!transaction.lotNumber) {
      return {
        valid: false,
        message: "กรุณากรอกเลขล็อต"
      };
    }

    if (
      !Number.isFinite(transaction.quantity) ||
      transaction.quantity <= 0
    ) {
      return {
        valid: false,
        message: "จำนวนต้องมากกว่า 0"
      };
    }

    if (!Number.isInteger(transaction.quantity)) {
      return {
        valid: false,
        message: "จำนวนต้องเป็นเลขจำนวนเต็ม"
      };
    }

    if (!transaction.recorderName) {
      return {
        valid: false,
        message: "กรุณากรอกชื่อผู้บันทึก"
      };
    }

    return {
      valid: true,
      message: ""
    };
  }


  /* =======================================================
     เพิ่มรายการใหม่
  ======================================================= */

  function addTransaction(transaction) {
    const transactions = getAllTransactions();

    const newTransaction =
      normalizeTransaction(transaction);

    const validation =
      validateTransaction(newTransaction);

    if (!validation.valid) {
      return {
        success: false,
        message: validation.message
      };
    }

    if (
      newTransaction.transactionType === "จ่าย"
    ) {
      const availableBalance =
        getLotBalance(
          newTransaction.ammoCode,
          newTransaction.lotNumber,
          newTransaction.ammoSize
        );

      if (
        newTransaction.quantity >
        availableBalance
      ) {
        return {
          success: false,
          message:
            `จำนวนคงเหลือของล็อตนี้มีเพียง ` +
            `${availableBalance.toLocaleString("th-TH")} นัด`
        };
      }
    }

    transactions.unshift(newTransaction);

    const saved =
      saveAllTransactions(transactions);

    if (!saved) {
      return {
        success: false,
        message: "ไม่สามารถบันทึกข้อมูลได้"
      };
    }

    return {
      success: true,
      message: "บันทึกข้อมูลเรียบร้อยแล้ว",
      transaction: newTransaction
    };
  }


  /* =======================================================
     ค้นหารายการจากรหัส
  ======================================================= */

  function getTransactionById(id) {
    const transactions =
      getAllTransactions();

    return (
      transactions.find(
        (transaction) =>
          String(transaction.id) ===
          String(id)
      ) || null
    );
  }


  /* =======================================================
     แก้ไขรายการ
  ======================================================= */

  function updateTransaction(
    id,
    updatedTransaction
  ) {
    const transactions =
      getAllTransactions();

    const index =
      transactions.findIndex(
        (transaction) =>
          String(transaction.id) ===
          String(id)
      );

    if (index === -1) {
      return {
        success: false,
        message: "ไม่พบรายการที่ต้องการแก้ไข"
      };
    }

    const oldTransaction =
      transactions[index];

    const normalized =
      normalizeTransaction({
        ...oldTransaction,
        ...updatedTransaction,
        id: oldTransaction.id,
        createdAt: oldTransaction.createdAt
      });

    const validation =
      validateTransaction(normalized);

    if (!validation.valid) {
      return {
        success: false,
        message: validation.message
      };
    }

    if (
      normalized.transactionType === "จ่าย"
    ) {
      const transactionsWithoutCurrent =
        transactions.filter(
          (transaction) =>
            String(transaction.id) !==
            String(id)
        );

      const availableBalance =
        calculateLotBalanceFromList(
          transactionsWithoutCurrent,
          normalized.ammoCode,
          normalized.lotNumber,
          normalized.ammoSize
        );

      if (
        normalized.quantity >
        availableBalance
      ) {
        return {
          success: false,
          message:
            `จำนวนคงเหลือของล็อตนี้มีเพียง ` +
            `${availableBalance.toLocaleString("th-TH")} นัด`
        };
      }
    }

    transactions[index] = normalized;

    const saved =
      saveAllTransactions(transactions);

    if (!saved) {
      return {
        success: false,
        message: "ไม่สามารถแก้ไขข้อมูลได้"
      };
    }

    return {
      success: true,
      message: "แก้ไขข้อมูลเรียบร้อยแล้ว",
      transaction: normalized
    };
  }


  /* =======================================================
     ลบรายการ
  ======================================================= */

  function deleteTransaction(id) {
    const transactions =
      getAllTransactions();

    const remainingTransactions =
      transactions.filter(
        (transaction) =>
          String(transaction.id) !==
          String(id)
      );

    if (
      remainingTransactions.length ===
      transactions.length
    ) {
      return {
        success: false,
        message: "ไม่พบรายการที่ต้องการลบ"
      };
    }

    const saved =
      saveAllTransactions(
        remainingTransactions
      );

    if (!saved) {
      return {
        success: false,
        message: "ไม่สามารถลบข้อมูลได้"
      };
    }

    return {
      success: true,
      message: "ลบรายการเรียบร้อยแล้ว"
    };
  }


  /* =======================================================
     ค้นหาและกรองรายการ
  ======================================================= */

  function searchTransactions(
    keyword = "",
    filterType = "ทั้งหมด"
  ) {
    const transactions =
      getAllTransactions();

    const normalizedKeyword =
      String(keyword)
        .trim()
        .toLowerCase();

    return transactions.filter(
      (transaction) => {
        const matchesType =
          filterType === "ทั้งหมด" ||
          transaction.transactionType ===
            filterType;

        const searchableText = [
          transaction.date,
          transaction.transactionType,
          transaction.ammoCode,
          transaction.ammoName,
          transaction.ammoSize,
          transaction.lotNumber,
          transaction.recorderName,
          transaction.note
        ]
          .join(" ")
          .toLowerCase();

        const matchesKeyword =
          !normalizedKeyword ||
          searchableText.includes(
            normalizedKeyword
          );

        return (
          matchesType &&
          matchesKeyword
        );
      }
    );
  }


  /* =======================================================
     คำนวณยอดคงเหลือตามล็อต
  ======================================================= */

  function calculateLotBalanceFromList(
    transactions,
    ammoCode,
    lotNumber,
    ammoSize
  ) {
    return transactions
      .filter(
        (transaction) =>
          transaction.ammoCode === ammoCode &&
          transaction.lotNumber === lotNumber &&
          transaction.ammoSize === ammoSize
      )
      .reduce(
        (balance, transaction) => {
          if (
            transaction.transactionType ===
            "รับ"
          ) {
            return (
              balance +
              Number(transaction.quantity)
            );
          }

          return (
            balance -
            Number(transaction.quantity)
          );
        },
        0
      );
  }


  function getLotBalance(
    ammoCode,
    lotNumber,
    ammoSize
  ) {
    const transactions =
      getAllTransactions();

    return calculateLotBalanceFromList(
      transactions,
      ammoCode,
      lotNumber,
      ammoSize
    );
  }


  /* =======================================================
     สรุปยอดคงเหลือตามชนิด
  ======================================================= */

  function getStockByType() {
    const transactions =
      getAllTransactions();

    const stockMap = {};

    transactions.forEach(
      (transaction) => {
        const key =
          `${transaction.ammoCode}|` +
          `${transaction.ammoName}|` +
          `${transaction.ammoSize}`;

        if (!stockMap[key]) {
          stockMap[key] = {
            ammoCode:
              transaction.ammoCode,

            ammoName:
              transaction.ammoName,

            ammoSize:
              transaction.ammoSize,

            balance: 0
          };
        }

        if (
          transaction.transactionType ===
          "รับ"
        ) {
          stockMap[key].balance +=
            Number(
              transaction.quantity
            );
        } else {
          stockMap[key].balance -=
            Number(
              transaction.quantity
            );
        }
      }
    );

    return Object.values(stockMap)
      .filter(
        (item) => item.balance !== 0
      )
      .sort(
        (a, b) =>
          a.ammoCode.localeCompare(
            b.ammoCode
          )
      );
  }


  /* =======================================================
     สรุปยอดคงเหลือตามล็อต
  ======================================================= */

  function getStockByLot() {
    const transactions =
      getAllTransactions();

    const stockMap = {};

    transactions.forEach(
      (transaction) => {
        const key =
          `${transaction.ammoCode}|` +
          `${transaction.ammoName}|` +
          `${transaction.ammoSize}|` +
          `${transaction.lotNumber}`;

        if (!stockMap[key]) {
          stockMap[key] = {
            ammoCode:
              transaction.ammoCode,

            ammoName:
              transaction.ammoName,

            ammoSize:
              transaction.ammoSize,

            lotNumber:
              transaction.lotNumber,

            balance: 0
          };
        }

        if (
          transaction.transactionType ===
          "รับ"
        ) {
          stockMap[key].balance +=
            Number(
              transaction.quantity
            );
        } else {
          stockMap[key].balance -=
            Number(
              transaction.quantity
            );
        }
      }
    );

    return Object.values(stockMap)
      .filter(
        (item) => item.balance !== 0
      )
      .sort((a, b) => {
        const codeCompare =
          a.ammoCode.localeCompare(
            b.ammoCode
          );

        if (codeCompare !== 0) {
          return codeCompare;
        }

        return a.lotNumber.localeCompare(
          b.lotNumber
        );
      });
  }


  /* =======================================================
     สรุปข้อมูลหน้าแรก
  ======================================================= */

  function getDashboardSummary() {
    const transactions =
      getAllTransactions();

    const today =
      new Date()
        .toISOString()
        .split("T")[0];

    let todayReceive = 0;
    let todayIssue = 0;
    let totalBalance = 0;

    transactions.forEach(
      (transaction) => {
        const quantity =
          Number(
            transaction.quantity
          );

        if (
          transaction.date === today &&
          transaction.transactionType ===
            "รับ"
        ) {
          todayReceive += quantity;
        }

        if (
          transaction.date === today &&
          transaction.transactionType ===
            "จ่าย"
        ) {
          todayIssue += quantity;
        }

        if (
          transaction.transactionType ===
          "รับ"
        ) {
          totalBalance += quantity;
        } else {
          totalBalance -= quantity;
        }
      }
    );

    const ammoTypes =
      new Set(
        transactions.map(
          (transaction) =>
            `${transaction.ammoCode}|` +
            `${transaction.ammoSize}`
        )
      );

    return {
      todayReceive,
      todayIssue,
      totalBalance,
      totalAmmoTypes:
        ammoTypes.size
    };
  }


  /* =======================================================
     รายการล่าสุด
  ======================================================= */

  function getRecentTransactions(
    limit = 5
  ) {
    return getAllTransactions()
      .slice(0, limit);
  }


  /* =======================================================
     เปิดให้ app.js เรียกใช้งาน
  ======================================================= */

  return {
    getAllTransactions,
    getTransactionById,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    searchTransactions,
    getLotBalance,
    getStockByType,
    getStockByLot,
    getDashboardSummary,
    getRecentTransactions
  };
})();


/* ทำให้ใช้งานจากไฟล์ app.js ได้ */
window.MangoDB = MangoDB;