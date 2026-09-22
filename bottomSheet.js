// AgriPortal Vision - Bottom Sheet Modal Manager

class BottomSheetManager {
  constructor() {
    this.activeSheetId = null;
    this.initBackdrop();
  }

  initBackdrop() {
    let backdrop = document.getElementById('sheet-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'sheet-backdrop';
      backdrop.className = 'sheet-backdrop';
      backdrop.onclick = () => this.close();
      document.body.appendChild(backdrop);
    }
    this.backdrop = backdrop;
  }

  open(sheetId) {
    const sheet = document.getElementById(sheetId);
    if (!sheet) {
      console.warn(`[BottomSheet] Element #${sheetId} not found`);
      return;
    }

    if (this.activeSheetId && this.activeSheetId !== sheetId) {
      this.close(this.activeSheetId);
    }

    this.activeSheetId = sheetId;
    this.backdrop.classList.add('active');
    sheet.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  close(sheetId = null) {
    const idToClose = sheetId || this.activeSheetId;
    if (!idToClose) return;

    const sheet = document.getElementById(idToClose);
    if (sheet) {
      sheet.classList.remove('active');
    }

    this.backdrop.classList.remove('active');
    document.body.style.overflow = '';
    this.activeSheetId = null;
  }
}

window.BottomSheet = new BottomSheetManager();

function openBottomSheet(id) {
  window.BottomSheet.open(id);
}

function closeBottomSheet(id) {
  window.BottomSheet.close(id);
}

window.openBottomSheet = openBottomSheet;
window.closeBottomSheet = closeBottomSheet;
