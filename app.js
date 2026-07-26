"use strict";

/* =========================================================
   Mango Arty4 Mobile
   ส่วนที่ 1
   เมนู ฟอร์ม รายการ และรายละเอียด
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  /* =======================================================
     ตัวแปรสถานะของแอป
  ======================================================= */

  let currentFilter = "ทั้งหมด";
  let selectedTransactionId = null;
  let currentStockView = "type";
  let toastTimer = null;


  /* =======================================================
     อ้างอิงส่วนประกอบหน้าเว็บ
  ======================================================= */

  const pages = document.querySelectorAll(".page");
  const navButtons = document.querySelectorAll(".nav-button");

  const currentDateText = document.getElementById(
    "currentDateText"
  );

  const todayReceive = document.getElementById(
    "todayReceive"
  );

  const todayIssue = document.getElementById(
    "todayIssue"
  );

  const totalBalance = document.getElementById(
    "totalBalance"
  );

  const totalAmmoTypes = document.getElementById(
    "totalAmmoTypes"
  );

  const quickAddButton = document.getElementById(
    "quickAddButton"
  );

  const showAllButton = document.getElementById(
    "showAllButton"
  );

  const recentTransactionList = document.getElementById(
    "recentTransactionList"
  );

  const transactionForm = document.getElementById(
    "transactionForm"
  );

  const formTitle = document.getElementById(
    "formTitle"
  );

  const editingId = document.getElementById(
    "editingId"
  );

  const transactionDate = document.getElementById(
    "transactionDate"
  );

  const ammoCode = document.getElementById(
    "ammoCode"
  );

  const ammoName = document.getElementById(
    "ammoName"
  );

  const ammoSize = document.getElementById(
    "ammoSize"
  );

  const lotNumber = document.getElementById(
    "lotNumber"
  );

  const quantity = document.getElementById(
    "quantity"
  );

  const recorderName = document.getElementById(
    "recorderName"
  );

  const note = document.getElementById(
    "note"
  );

  const decreaseQuantityButton = document.getElementById(
    "decreaseQuantityButton"
  );

  const increaseQuantityButton = document.getElementById(
    "increaseQuantityButton"
  );

  const cancelFormButton = document.getElementById(
    "cancelFormButton"
  );

  const saveTransactionButton = document.getElementById(
    "saveTransactionButton"
  );

  const searchInput = document.getElementById(
    "searchInput"
  );

  const filterButtons = document.querySelectorAll(
    ".filter-button"
  );

  const transactionList = document.getElementById(
    "transactionList"
  );

  const backFromDetailButton = document.getElementById(
    "backFromDetailButton"
  );

  const editTransactionButton = document.getElementById(
    "editTransactionButton"
  );

  const deleteTransactionButton = document.getElementById(
    "deleteTransactionButton"
  );

  const copyTransactionButton = document.getElementById(
    "copyTransactionButton"
  );

  const shareTransactionButton = document.getElementById(
    "shareTransactionButton"
  );

  const detailType = document.getElementById(
    "detailType"
  );

  const detailRecordNumber = document.getElementById(
    "detailRecordNumber"
  );

  const detailCode = document.getElementById(
    "detailCode"
  );

  const detailName = document.getElementById(
    "detailName"
  );

  const detailDate = document.getElementById(
    "detailDate"
  );

  const detailTransactionType = document.getElementById(
    "detailTransactionType"
  );

  const detailAmmoCode = document.getElementById(
    "detailAmmoCode"
  );

  const detailAmmoName = document.getElementById(
    "detailAmmoName"
  );

  const detailAmmoSize = document.getElementById(
    "detailAmmoSize"
  );

  const detailLotNumber = document.getElementById(
    "detailLotNumber"
  );

  const detailQuantity = document.getElementById(
    "detailQuantity"
  );

  const detailRecorder = document.getElementById(
    "detailRecorder"
  );

  const detailNote = document.getElementById(
    "detailNote"
  );

  const stockTabs = document.querySelectorAll(
    ".stock-tab"
  );

  const stockList = document.getElementById(
    "stockList"
  );

  const toast = document.getElementById(
    "toast"
  );

  const confirmModal = document.getElementById(
    "confirmModal"
  );

  const cancelDeleteButton = document.getElementById(
    "cancelDeleteButton"
  );

  const confirmDeleteButton = document.getElementById(
    "confirmDeleteButton"
  );


  /* =======================================================
     ตรวจสอบฐานข้อมูล
  ======================================================= */

  if (!window.MangoDB) {
    console.error(
      "ไม่พบ MangoDB กรุณาตรวจสอบไฟล์ database.js"
    );

    showToast(
      "ไม่พบระบบฐานข้อมูล กรุณาตรวจสอบไฟล์ database.js",
      true
    );

    return;
  }


  /* =======================================================
     เปิดหน้าในแอป
  ======================================================= */

  function showPage(pageId) {
    pages.forEach((page) => {
      page.classList.toggle(
        "active",
        page.id === pageId
      );
    });

    navButtons.forEach((button) => {
      button.classList.toggle(
        "active",
        button.dataset.page === pageId
      );
    });

    if (pageId === "homePage") {
      renderDashboard();
      renderRecentTransactions();
    }

    if (pageId === "listPage") {
      renderTransactionList();
    }

    if (pageId === "stockPage") {
      renderStockList();
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }


  /* =======================================================
     เมนูด้านล่าง
  ======================================================= */

  navButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const pageId = button.dataset.page;

      if (pageId === "formPage") {
        resetTransactionForm();
      }

      showPage(pageId);
    });
  });


  /* =======================================================
     แสดงวันที่ปัจจุบัน
  ======================================================= */

  function setCurrentDateText() {
    const now = new Date();

    currentDateText.textContent =
      now.toLocaleDateString(
        "th-TH",
        {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric"
        }
      );
  }


  function getTodayInputValue() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(
      now.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      now.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }


  /* =======================================================
     แปลงวันที่สำหรับแสดงผล
  ======================================================= */

  function formatThaiDate(dateString) {
    if (!dateString) {
      return "-";
    }

    const date = new Date(
      `${dateString}T00:00:00`
    );

    if (Number.isNaN(date.getTime())) {
      return dateString;
    }

    return date.toLocaleDateString(
      "th-TH",
      {
        day: "numeric",
        month: "short",
        year: "numeric"
      }
    );
  }


  /* =======================================================
     ป้องกัน HTML อันตราย
  ======================================================= */

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }


  /* =======================================================
     กล่องแจ้งเตือน
  ======================================================= */

  function showToast(message, isError = false) {
    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.classList.toggle(
      "error",
      isError
    );

    toast.classList.add("show");

    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2600);
  }


  /* =======================================================
     แสดงข้อมูลหน้าแรก
  ======================================================= */

  function renderDashboard() {
    const summary =
      MangoDB.getDashboardSummary();

    todayReceive.textContent =
      Number(summary.todayReceive)
        .toLocaleString("th-TH");

    todayIssue.textContent =
      Number(summary.todayIssue)
        .toLocaleString("th-TH");

    totalBalance.textContent =
      Number(summary.totalBalance)
        .toLocaleString("th-TH");

    totalAmmoTypes.textContent =
      Number(summary.totalAmmoTypes)
        .toLocaleString("th-TH");
  }


  /* =======================================================
     สร้าง HTML รายการรับ–จ่าย
  ======================================================= */

  function createTransactionItem(transaction) {
    const typeClass =
      transaction.transactionType === "รับ"
        ? "receive"
        : "issue";

    const quantityText =
      Number(transaction.quantity)
        .toLocaleString("th-TH");

    const safeId = escapeHtml(
      transaction.id
    );

    return `
      <article
        class="transaction-item ${typeClass}"
        data-id="${safeId}"
        role="button"
        tabindex="0"
      >
        <div class="transaction-code">
          ${escapeHtml(transaction.ammoCode)}
        </div>

        <div class="transaction-main">
          <h3>
            ${escapeHtml(transaction.ammoName)}
            ${escapeHtml(transaction.ammoSize)}
          </h3>

          <p>
            ล็อต ${escapeHtml(transaction.lotNumber)}
          </p>

          <small>
            ${escapeHtml(transaction.transactionType)}
            •
            ${formatThaiDate(transaction.date)}
            </small>
        </div>

        <div class="transaction-side">
          <strong>
            ${quantityText} นัด
          </strong>

          <span>
            ${escapeHtml(transaction.recorderName)}
          </span>
        </div>
      </article>
    `;
  }


  /* =======================================================
     แสดงรายการล่าสุด
  ======================================================= */

  function renderRecentTransactions() {
    const transactions =
      MangoDB.getRecentTransactions(5);

    if (transactions.length === 0) {
      recentTransactionList.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🗂️</div>
          <h3>ยังไม่มีข้อมูล</h3>
          <p>
            กดปุ่มบันทึกรับ–จ่ายเพื่อเพิ่มรายการแรก
          </p>
        </div>
      `;

      return;
    }

    recentTransactionList.innerHTML =
      transactions
        .map(createTransactionItem)
        .join("");

    bindTransactionItemEvents(
      recentTransactionList
    );
  }


  /* =======================================================
     แสดงรายการทั้งหมด
  ======================================================= */

  function renderTransactionList() {
    const keyword =
      searchInput.value.trim();

    const transactions =
      MangoDB.searchTransactions(
        keyword,
        currentFilter
      );

    if (transactions.length === 0) {
      transactionList.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📋</div>
          <h3>ไม่พบรายการ</h3>
          <p>
            ลองเปลี่ยนคำค้นหาหรือตัวกรอง
          </p>
        </div>
      `;

      return;
    }

    transactionList.innerHTML =
      transactions
        .map(createTransactionItem)
        .join("");

    bindTransactionItemEvents(
      transactionList
    );
  }


  /* =======================================================
     ผูกเหตุการณ์กับการ์ดรายการ
  ======================================================= */

  function bindTransactionItemEvents(container) {
    const items =
      container.querySelectorAll(
        ".transaction-item"
      );

    items.forEach((item) => {
      item.addEventListener("click", () => {
        openTransactionDetail(
          item.dataset.id
        );
      });

      item.addEventListener(
        "keydown",
        (event) => {
          if (
            event.key === "Enter" ||
            event.key === " "
          ) {
            event.preventDefault();

            openTransactionDetail(
              item.dataset.id
            );
          }
        }
      );
    });
  }


  /* =======================================================
     เปิดรายละเอียดรายการ
  ======================================================= */

  function openTransactionDetail(id) {
    const transaction =
      MangoDB.getTransactionById(id);

    if (!transaction) {
      showToast(
        "ไม่พบรายการที่เลือก",
        true
      );

      return;
    }

    selectedTransactionId =
      transaction.id;

    detailType.textContent =
      transaction.transactionType;

    detailType.classList.toggle(
      "issue",
      transaction.transactionType === "จ่าย"
    );

    detailRecordNumber.textContent =
      `รายการเลขที่ ${String(
        transaction.id
      ).slice(-8)}`;

    detailCode.textContent =
      transaction.ammoCode || "-";

    detailName.textContent =
      transaction.ammoName || "-";

    detailDate.textContent =
      formatThaiDate(transaction.date);

    detailTransactionType.textContent =
      transaction.transactionType || "-";

    detailAmmoCode.textContent =
      transaction.ammoCode || "-";

    detailAmmoName.textContent =
      transaction.ammoName || "-";

    detailAmmoSize.textContent =
      transaction.ammoSize || "-";

    detailLotNumber.textContent =
      transaction.lotNumber || "-";

    detailQuantity.textContent =
      `${Number(transaction.quantity)
        .toLocaleString("th-TH")} นัด`;

    detailRecorder.textContent =
      transaction.recorderName || "-";

    detailNote.textContent =
      transaction.note || "-";

    showPage("detailPage");
  }


  /* =======================================================
     เตรียมฟอร์มใหม่
  ======================================================= */

  function resetTransactionForm() {
    transactionForm.reset();

    editingId.value = "";
    formTitle.textContent =
      "บันทึกรับ–จ่าย";

    saveTransactionButton.textContent =
      "บันทึกข้อมูล";

    transactionDate.value =
      getTodayInputValue();

    quantity.value = "1";

    const receiveRadio =
      document.querySelector(
        'input[name="transactionType"][value="รับ"]'
      );

    if (receiveRadio) {
      receiveRadio.checked = true;
    }
  }


  /* =======================================================
     อ่านข้อมูลจากฟอร์ม
  ======================================================= */

  function getFormTransactionData() {
    const selectedType =
      document.querySelector(
        'input[name="transactionType"]:checked'
      );

    return {
      transactionType:
        selectedType
          ? selectedType.value
          : "",

      date:
        transactionDate.value,

      ammoCode:
        ammoCode.value,

      ammoName:
        ammoName.value.trim(),

      ammoSize:
        ammoSize.value,

      lotNumber:
        lotNumber.value.trim(),

      quantity:
        Number(quantity.value),

      recorderName:
        recorderName.value.trim(),

      note:
        note.value.trim()
    };
  }


  /* =======================================================
     บันทึกหรือแก้ไขรายการ
  ======================================================= */

  transactionForm.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();

      const transactionData =
        getFormTransactionData();

      let result;

      if (editingId.value) {
        result =
          MangoDB.updateTransaction(
            editingId.value,
            transactionData
          );
      } else {
        result =
          MangoDB.addTransaction(
            transactionData
          );
      }

      if (!result.success) {
        showToast(
          result.message,
          true
        );

        return;
      }

      showToast(result.message);

      selectedTransactionId =
        result.transaction
          ? result.transaction.id
          : selectedTransactionId;

      resetTransactionForm();
      renderDashboard();
      renderRecentTransactions();
      renderTransactionList();
      renderStockList();

      showPage("homePage");
    }
  );


  /* =======================================================
     เพิ่มและลดจำนวน
  ======================================================= */

  decreaseQuantityButton.addEventListener(
    "click",
    () => {
      const currentValue =
        Number(quantity.value) || 1;

      quantity.value =
        Math.max(
          1,
          currentValue - 1
        );
    }
  );

  increaseQuantityButton.addEventListener(
    "click",
    () => {
      const currentValue =
        Number(quantity.value) || 0;

      quantity.value =
        currentValue + 1;
    }
  );


  /* =======================================================
     ปุ่มหน้าแรก
  ======================================================= */

  quickAddButton.addEventListener(
    "click",
    () => {
      resetTransactionForm();
      showPage("formPage");
    }
  );

  showAllButton.addEventListener(
    "click",
    () => {
      showPage("listPage");
    }
  );


  /* =======================================================
     ยกเลิกฟอร์ม
  ======================================================= */

  cancelFormButton.addEventListener(
    "click",
    () => {
      resetTransactionForm();
      showPage("homePage");
    }
  );


  /* =======================================================
     ค้นหาและกรอง
  ======================================================= */

  searchInput.addEventListener(
    "input",
    renderTransactionList
  );

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      currentFilter =
        button.dataset.filter;

      filterButtons.forEach(
        (filterButton) => {
          filterButton.classList.toggle(
            "active",
            filterButton === button
          );
        }
      );

      renderTransactionList();
    });
  });


  /* =======================================================
     ย้อนกลับจากรายละเอียด
  ======================================================= */

  backFromDetailButton.addEventListener(
    "click",
    () => {
      showPage("listPage");
    }
  );
    /* =======================================================
     แก้ไขรายการ
  ======================================================= */

  editTransactionButton.addEventListener(
    "click",
    () => {
      if (!selectedTransactionId) {
        showToast(
          "กรุณาเลือกรายการก่อน",
          true
        );

        return;
      }

      const transaction =
        MangoDB.getTransactionById(
          selectedTransactionId
        );

      if (!transaction) {
        showToast(
          "ไม่พบรายการที่ต้องการแก้ไข",
          true
        );

        return;
      }

      editingId.value =
        transaction.id;

      formTitle.textContent =
        "แก้ไขรายการรับ–จ่าย";

      saveTransactionButton.textContent =
        "บันทึกการแก้ไข";

      const typeRadio =
        document.querySelector(
          `input[name="transactionType"][value="${transaction.transactionType}"]`
        );

      if (typeRadio) {
        typeRadio.checked = true;
      }

      transactionDate.value =
        transaction.date;

      ammoCode.value =
        transaction.ammoCode;

      ammoName.value =
        transaction.ammoName;

      ammoSize.value =
        transaction.ammoSize;

      lotNumber.value =
        transaction.lotNumber;

      quantity.value =
        transaction.quantity;

      recorderName.value =
        transaction.recorderName;

      note.value =
        transaction.note || "";

      showPage("formPage");
    }
  );


  /* =======================================================
     เปิดกล่องยืนยันการลบ
  ======================================================= */

  deleteTransactionButton.addEventListener(
    "click",
    () => {
      if (!selectedTransactionId) {
        showToast(
          "กรุณาเลือกรายการก่อน",
          true
        );

        return;
      }

      confirmModal.classList.add("show");
    }
  );


  cancelDeleteButton.addEventListener(
    "click",
    () => {
      confirmModal.classList.remove("show");
    }
  );


  confirmModal.addEventListener(
    "click",
    (event) => {
      if (event.target === confirmModal) {
        confirmModal.classList.remove(
          "show"
        );
      }
    }
  );


  confirmDeleteButton.addEventListener(
    "click",
    () => {
      if (!selectedTransactionId) {
        confirmModal.classList.remove(
          "show"
        );

        return;
      }

      const result =
        MangoDB.deleteTransaction(
          selectedTransactionId
        );

      confirmModal.classList.remove(
        "show"
      );

      if (!result.success) {
        showToast(
          result.message,
          true
        );

        return;
      }

      selectedTransactionId = null;

      showToast(result.message);

      renderDashboard();
      renderRecentTransactions();
      renderTransactionList();
      renderStockList();

      showPage("listPage");
    }
  );


  /* =======================================================
     สร้างข้อความสำหรับคัดลอกหรือแชร์
  ======================================================= */

  function createTransactionText(
    transaction
  ) {
    return [
      "Mango Arty4 โปรแกรมบัญชีกระสุน",
      "",
      `วันที่ : ${formatThaiDate(
        transaction.date
      )}`,

      `ประเภท : ${
        transaction.transactionType
      }`,

      `รหัสชนิดกระสุน : ${
        transaction.ammoCode
      }`,

      `ชื่อกระสุน : ${
        transaction.ammoName
      }`,

      `ขนาด : ${
        transaction.ammoSize
      }`,

      `เลขล็อต : ${
        transaction.lotNumber
      }`,

      `จำนวน : ${Number(
        transaction.quantity
      ).toLocaleString("th-TH")} นัด`,

      `ผู้บันทึก : ${
        transaction.recorderName
      }`,

      `หมายเหตุ : ${
        transaction.note || "-"
      }`
    ].join("\n");
  }


  /* =======================================================
     คัดลอกรายการที่เลือก
  ======================================================= */

  copyTransactionButton.addEventListener(
    "click",
    async () => {
      if (!selectedTransactionId) {
        showToast(
          "กรุณาเลือกรายการก่อน",
          true
        );

        return;
      }

      const transaction =
        MangoDB.getTransactionById(
          selectedTransactionId
        );

      if (!transaction) {
        showToast(
          "ไม่พบรายการที่เลือก",
          true
        );

        return;
      }

      const text =
        createTransactionText(
          transaction
        );

      try {
        if (
          navigator.clipboard &&
          window.isSecureContext
        ) {
          await navigator.clipboard.writeText(
            text
          );
        } else {
          fallbackCopyText(text);
        }

        showToast(
          "คัดลอกรายการเรียบร้อยแล้ว"
        );
      } catch (error) {
        console.error(
          "คัดลอกไม่สำเร็จ:",
          error
        );

        try {
          fallbackCopyText(text);

          showToast(
            "คัดลอกรายการเรียบร้อยแล้ว"
          );
        } catch (fallbackError) {
          console.error(
            "คัดลอกสำรองไม่สำเร็จ:",
            fallbackError
          );

          showToast(
            "ไม่สามารถคัดลอกข้อมูลได้",
            true
          );
        }
      }
    }
  );


  function fallbackCopyText(text) {
    const textArea =
      document.createElement(
        "textarea"
      );

    textArea.value = text;
    textArea.setAttribute(
      "readonly",
      ""
    );

    textArea.style.position =
      "fixed";

    textArea.style.left =
      "-9999px";

    document.body.appendChild(
      textArea
    );

    textArea.select();
    textArea.setSelectionRange(
      0,
      textArea.value.length
    );

    const copied =
      document.execCommand("copy");

    document.body.removeChild(
      textArea
    );

    if (!copied) {
      throw new Error(
        "เบราว์เซอร์ไม่อนุญาตให้คัดลอก"
      );
    }
  }


  /* =======================================================
     แชร์รายการที่เลือก
  ======================================================= */

  shareTransactionButton.addEventListener(
    "click",
    async () => {
      if (!selectedTransactionId) {
        showToast(
          "กรุณาเลือกรายการก่อน",
          true
        );

        return;
      }

      const transaction =
        MangoDB.getTransactionById(
          selectedTransactionId
        );

      if (!transaction) {
        showToast(
          "ไม่พบรายการที่เลือก",
          true
        );

        return;
      }

      const text =
        createTransactionText(
          transaction
        );

      if (navigator.share) {
        try {
          await navigator.share({
            title:
              "Mango Arty4 รายการกระสุน",

            text
          });

          showToast(
            "เปิดเมนูแชร์แล้ว"
          );
        } catch (error) {
          if (
            error.name !== "AbortError"
          ) {
            console.error(
              "แชร์ไม่สำเร็จ:",
              error
            );

            showToast(
              "ไม่สามารถแชร์รายการได้",
              true
            );
          }
        }

        return;
      }

      try {
        if (
          navigator.clipboard &&
          window.isSecureContext
        ) {
          await navigator.clipboard.writeText(
            text
          );
        } else {
          fallbackCopyText(text);
        }

        showToast(
          "อุปกรณ์ไม่รองรับการแชร์ จึงคัดลอกข้อความให้แล้ว"
        );
      } catch (error) {
        showToast(
          "อุปกรณ์นี้ไม่รองรับการแชร์",
          true
        );
      }
    }
  );


  /* =======================================================
     แสดงหน้าคงคลัง
  ======================================================= */

  function renderStockList() {
    const stockItems =
      currentStockView === "lot"
        ? MangoDB.getStockByLot()
        : MangoDB.getStockByType();

    if (stockItems.length === 0) {
      stockList.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📦</div>
          <h3>ยังไม่มีข้อมูลคงคลัง</h3>
          <p>
            บันทึกรายการรับเพื่อเริ่มคำนวณยอดคงเหลือ
          </p>
        </div>
      `;

      return;
    }

    const highestBalance =
      Math.max(
        ...stockItems.map(
          (item) =>
            Math.max(
              Number(item.balance),
              0
            )
        ),
        1
      );

    stockList.innerHTML =
      stockItems
        .map((item) => {
          const balance =
            Number(item.balance);

          const progress =
            Math.max(
              0,
              Math.min(
                100,
                (
                  Math.max(balance, 0) /
                  highestBalance
                ) * 100
              )
            );

          const lotText =
            currentStockView === "lot"
              ? `ล็อต ${escapeHtml(
                  item.lotNumber
                )} • `
              : "";

          return `
            <article class="stock-item">
              <div class="stock-top">

                <div class="stock-identity">
                  <div class="stock-icon">
                    ${escapeHtml(item.ammoCode)}
                  </div>

                  <div class="stock-info">
                    <h3>
                      ${escapeHtml(item.ammoCode)}
                    </h3>

                    <p>
                      ${lotText}
                      ${escapeHtml(item.ammoName)}
                      ${escapeHtml(item.ammoSize)}
                    </p>
                  </div>
                </div>

                <div class="stock-amount">
                  <span>คงเหลือ</span>

                  <strong>
                    ${balance.toLocaleString(
                      "th-TH"
                    )} นัด
                    </strong>
                </div>

              </div>

              <div class="stock-progress">
                <div
                  class="stock-progress-bar"
                  style="width: ${progress}%"
                ></div>
              </div>
            </article>
          `;
        })
        .join("");
  }


  /* =======================================================
     เปลี่ยนการสรุปคงคลัง
  ======================================================= */

  stockTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      currentStockView =
        tab.dataset.stockView;

      stockTabs.forEach(
        (stockTab) => {
          stockTab.classList.toggle(
            "active",
            stockTab === tab
          );
        }
      );

      renderStockList();
    });
  });


  /* =======================================================
     เติมชื่อกระสุนอัตโนมัติตามรหัส
  ======================================================= */

  const ammoCodeDefaults = {
    HE: {
      name: "กระสุนระเบิด",
      size: "155 mm"
    },

    WP: {
      name: "กระสุนควันฟอสฟอรัสขาว",
      size: "155 mm"
    },

    ILLUM: {
      name: "กระสุนส่องสว่าง",
      size: "155 mm"
    },

    SMK: {
      name: "กระสุนควัน",
      size: "155 mm"
    },

    HEAT: {
      name: "กระสุนเจาะเกราะ",
      size: "155 mm"
    }
  };


  ammoCode.addEventListener(
    "change",
    () => {
      const defaults =
        ammoCodeDefaults[
          ammoCode.value
        ];

      if (!defaults) {
        return;
      }

      ammoName.value =
        defaults.name;

      ammoSize.value =
        defaults.size;
    }
  );


  /* =======================================================
     ปิดกล่องยืนยันด้วยปุ่ม Escape
  ======================================================= */

  document.addEventListener(
    "keydown",
    (event) => {
      if (
        event.key === "Escape" &&
        confirmModal.classList.contains(
          "show"
        )
      ) {
        confirmModal.classList.remove(
          "show"
        );
      }
    }
  );


  /* =======================================================
     เริ่มต้นแอป
  ======================================================= */

  function initializeApp() {
    setCurrentDateText();
    resetTransactionForm();
    renderDashboard();
    renderRecentTransactions();
    renderTransactionList();
    renderStockList();
    showPage("homePage");
  }

  initializeApp();
});
         