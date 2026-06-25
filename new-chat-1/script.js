const loginTab = document.querySelector("#loginTab");
const registerTab = document.querySelector("#registerTab");
const authPage = document.querySelector("#authPage");
const dashboardPage = document.querySelector("#dashboardPage");
const authForm = document.querySelector("#authForm");
const usernameInput = document.querySelector("#usernameInput");
const passwordInput = document.querySelector("#passwordInput");
const submitButton = document.querySelector("#submitButton");
const message = document.querySelector("#message");
const profileButton = document.querySelector("#profileButton");
const topAvatar = document.querySelector("#topAvatar");
const topUsername = document.querySelector("#topUsername");
const profileDialog = document.querySelector("#profileDialog");
const profileForm = document.querySelector("#profileForm");
const closeProfileButton = document.querySelector("#closeProfileButton");
const profileAvatar = document.querySelector("#profileAvatar");
const avatarInput = document.querySelector("#avatarInput");
const profileUsername = document.querySelector("#profileUsername");
const currentPasswordInput = document.querySelector("#currentPasswordInput");
const newPasswordInput = document.querySelector("#newPasswordInput");
const profileMessage = document.querySelector("#profileMessage");
const logoutButton = document.querySelector("#logoutButton");
const inventoryButton = document.querySelector("#inventoryButton");
const inventoryDialog = document.querySelector("#inventoryDialog");
const closeInventoryButton = document.querySelector("#closeInventoryButton");
const inventoryGrid = document.querySelector("#inventoryGrid");
const inventoryCount = document.querySelector("#inventoryCount");
const inventoryMax = document.querySelector("#inventoryMax");
const inventoryMessage = document.querySelector("#inventoryMessage");
const addTestItemButton = document.querySelector("#addTestItemButton");
const clearInventoryButton = document.querySelector("#clearInventoryButton");
const moveToWarehouseButton = document.querySelector("#moveToWarehouseButton");
const warehouseButton = document.querySelector("#warehouseButton");
const warehouseDialog = document.querySelector("#warehouseDialog");
const closeWarehouseButton = document.querySelector("#closeWarehouseButton");
const warehouseGrid = document.querySelector("#warehouseGrid");
const warehouseCount = document.querySelector("#warehouseCount");
const warehouseMax = document.querySelector("#warehouseMax");
const warehouseMessage = document.querySelector("#warehouseMessage");
const moveToInventoryButton = document.querySelector("#moveToInventoryButton");
const addWarehouseItemButton = document.querySelector("#addWarehouseItemButton");
const topGoldCount = document.querySelector("#topGoldCount");
const startAdventureButton = document.querySelector("#startAdventureButton");
const mapDialog = document.querySelector("#mapDialog");
const closeMapButton = document.querySelector("#closeMapButton");
const locationButtons = document.querySelectorAll(".map-node");

let mode = "login";
let currentUser = null;
let selectedAvatar = "";

async function apiRequest(url, data) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "请求失败了。");
  }

  return result;
}

async function apiGet(url) {
  const response = await fetch(url);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "请求失败了。");
  }

  return result;
}

function getDefaultAvatar(username) {
  return username.slice(0, 1).toUpperCase() || "旅";
}

function setAvatarElement(element, avatar, username) {
  element.style.backgroundImage = "";
  element.textContent = getDefaultAvatar(username);

  if (avatar) {
    element.style.backgroundImage = `url(${avatar})`;
    element.textContent = "";
  }
}

function showMessage(target, text, type = "normal") {
  target.textContent = text;
  target.className = `message ${type}`;
}

function showAuth() {
  currentUser = null;
  authPage.classList.remove("hidden");
  dashboardPage.classList.add("hidden");
}

async function showDashboard(user) {
  currentUser = user;
  topUsername.textContent = user.username;
  setAvatarElement(topAvatar, user.avatar, user.username);
  authPage.classList.add("hidden");
  dashboardPage.classList.remove("hidden");

  // 加载并显示金块
  const gold = await loadGold();
  updateGoldDisplay(gold);
}

function setMode(nextMode) {
  mode = nextMode;
  const isLogin = mode === "login";

  loginTab.classList.toggle("active", isLogin);
  registerTab.classList.toggle("active", !isLogin);
  submitButton.textContent = isLogin ? "进入旅程" : "创建账号";
  passwordInput.autocomplete = isLogin ? "current-password" : "new-password";

  authForm.reset();
  showMessage(message, isLogin ? "欢迎回来，冒险者。" : "创建你的冒险者身份吧。", "normal");
  usernameInput.focus();
}

async function register(username, password) {
  try {
    const result = await apiRequest("/api/register", { username, password });
    showMessage(message, result.message, "success");
    setMode("login");
    usernameInput.value = username;
  } catch (error) {
    showMessage(message, error.message, "error");
  }
}

async function login(username, password) {
  try {
    const result = await apiRequest("/api/login", { username, password });
    showMessage(message, result.message, "success");
    showDashboard(result.user);
  } catch (error) {
    showMessage(message, error.message, "error");
  }
}

function openProfile() {
  if (!currentUser) {
    return;
  }

  selectedAvatar = currentUser.avatar || "";
  profileUsername.value = currentUser.username;
  currentPasswordInput.value = "";
  newPasswordInput.value = "";
  avatarInput.value = "";
  setAvatarElement(profileAvatar, selectedAvatar, currentUser.username);
  showMessage(profileMessage, "修改头像或密码后，点击保存修改。", "normal");
  profileDialog.showModal();
}

async function saveProfile() {
  if (!currentUser) {
    showMessage(profileMessage, "没有找到当前账号，请重新登录。", "error");
    return;
  }

  const currentPassword = currentPasswordInput.value.trim();
  const newPassword = newPasswordInput.value.trim();

  try {
    const result = await apiRequest("/api/profile", {
      username: currentUser.username,
      currentPassword,
      newPassword,
      avatar: selectedAvatar
    });

    currentUser = result.user;
    setAvatarElement(topAvatar, currentUser.avatar, currentUser.username);
    setAvatarElement(profileAvatar, currentUser.avatar, currentUser.username);
    showMessage(profileMessage, result.message, "success");
    currentPasswordInput.value = "";
    newPasswordInput.value = "";
  } catch (error) {
    showMessage(profileMessage, error.message, "error");
  }
}

async function logout() {
  try {
    await apiRequest("/api/logout", {});
  } catch {
  }

  profileDialog.close();
  inventoryDialog.close();
  warehouseDialog.close();
  setMode("login");
  showAuth();
}

// 物品配置（用图片显示）
const itemConfig = {
  apple: {
    id: "apple",
    name: "苹果",
    icon: "像素苹果.png",
    type: "food",
    stackable: true
  },
  gold: {
    id: "gold",
    name: "金块",
    icon: "像素金块.png",
    type: "currency",
    stackable: true
  },
  baseball_bat: {
    id: "baseball_bat",
    name: "棒球棍",
    icon: "棒球棍.png",
    type: "weapon",
    stackable: false,
    size: [2, 2],
    damage: 3
  }
};

// 测试物品列表
const testItems = [
  { id: "apple", count: 5 },
];

async function loadInventory() {
  if (!currentUser) return [];

  try {
    const result = await apiGet("/api/inventory");
    return result.inventory || [];
  } catch (error) {
    showMessage(inventoryMessage, error.message, "error");
    return [];
  }
}

async function saveInventory(inventory) {
  if (!currentUser) return false;

  try {
    const result = await apiRequest("/api/inventory", { inventory });
    return result.ok;
  } catch (error) {
    showMessage(inventoryMessage, error.message, "error");
    return false;
  }
}

function renderInventory(inventory) {
  const maxSlots = 20;
  inventoryMax.textContent = maxSlots;
  inventoryCount.textContent = inventory.length;

  inventoryGrid.innerHTML = "";

  for (let i = 0; i < maxSlots; i++) {
    const slot = document.createElement("div");
    slot.className = "inventory-slot";

    if (inventory[i]) {
      const itemData = inventory[i];
      // 优先从配置表取，兼容旧数据格式
      const itemInfo = itemConfig[itemData.id] || {
        name: itemData.name || itemData.id,
        icon: itemData.icon || ""
      };
      slot.classList.add("filled");
      slot.innerHTML = `
        <img class="item-icon" src="${itemInfo.icon}" alt="${itemInfo.name}">
        ${itemData.count > 1 ? `<span class="item-count">${itemData.count}</span>` : ""}
        <span class="item-name">${itemInfo.name}</span>
      `;
      slot.title = itemInfo.name;
      slot.dataset.itemId = itemData.id;
    }

    inventoryGrid.appendChild(slot);
  }
}

async function openInventory() {
  if (!currentUser) return;

  showMessage(inventoryMessage, "正在加载背包...", "normal");
  const inventory = await loadInventory();
  renderInventory(inventory);
  showMessage(inventoryMessage, "点击物品可以查看详情", "normal");
  inventoryDialog.showModal();
}

function closeInventory() {
  inventoryDialog.close();
}

async function addTestItem() {
  if (!currentUser) return;

  const inventory = await loadInventory();
  const maxSlots = 20;

  if (inventory.length >= maxSlots) {
    showMessage(inventoryMessage, "背包满了！", "error");
    return;
  }

  // 选苹果（测试用）
  const item = testItems[0];
  const itemInfo = itemConfig[item.id] || {};

  // 检查是否可堆叠
  if (itemInfo.stackable !== false) {
    // 可堆叠：检查是否已有相同物品
    const existingItem = inventory.find(i => i.id === item.id);
    if (existingItem) {
      existingItem.count += item.count;
    } else {
      if (inventory.length >= maxSlots) {
        showMessage(inventoryMessage, "背包满了！", "error");
        return;
      }
      inventory.push({ ...item });
    }
  } else {
    // 不可堆叠：直接占新格子
    if (inventory.length >= maxSlots) {
      showMessage(inventoryMessage, "背包满了！", "error");
      return;
    }
    inventory.push({ ...item, count: 1 });
  }

  const saved = await saveInventory(inventory);
  if (saved) {
    renderInventory(inventory);
    const itemInfo = itemConfig[item.id] || { name: item.id };
    showMessage(inventoryMessage, `获得了 ${itemInfo.name} x${item.count}！`, "success");
  }
}

async function clearInventory() {
  if (!currentUser) return;

  const saved = await saveInventory([]);
  if (saved) {
    renderInventory([]);
    showMessage(inventoryMessage, "背包已清空", "success");
  }
}

async function moveToWarehouse() {
  if (!currentUser) return;

  const inventory = await loadInventory();
  const warehouse = await loadWarehouse();
  const maxWarehouseSlots = 50;

  if (inventory.length === 0) {
    showMessage(inventoryMessage, "背包里没有东西可以移", "error");
    return;
  }

  if (warehouse.length >= maxWarehouseSlots) {
    showMessage(inventoryMessage, "仓库满了！", "error");
    return;
  }

  // 移第一个物品到仓库
  const item = inventory[0];
  const itemInfo = itemConfig[item.id] || {};

  if (itemInfo.stackable !== false) {
    // 可堆叠
    const existingItem = warehouse.find(i => i.id === item.id);
    if (existingItem) {
      existingItem.count += item.count;
    } else {
      if (warehouse.length >= maxWarehouseSlots) {
        showMessage(inventoryMessage, "仓库满了！", "error");
        return;
      }
      warehouse.push({ ...item });
    }
  } else {
    // 不可堆叠
    if (warehouse.length >= maxWarehouseSlots) {
      showMessage(inventoryMessage, "仓库满了！", "error");
      return;
    }
    warehouse.push({ ...item });
  }

  inventory.shift();

  const inventorySaved = await saveInventory(inventory);
  const warehouseSaved = await saveWarehouse(warehouse);

  if (inventorySaved && warehouseSaved) {
    renderInventory(inventory);
    showMessage(inventoryMessage, `已将 ${item.icon} ${item.name} 移到仓库`, "success");
  }
}

// ========== 仓库功能 ==========

async function loadWarehouse() {
  if (!currentUser) return [];

  try {
    const result = await apiGet("/api/warehouse");
    return result.warehouse || [];
  } catch (error) {
    showMessage(warehouseMessage, error.message, "error");
    return [];
  }
}

async function saveWarehouse(warehouse) {
  if (!currentUser) return false;

  try {
    const result = await apiRequest("/api/warehouse", { warehouse });
    return result.ok;
  } catch (error) {
    showMessage(warehouseMessage, error.message, "error");
    return false;
  }
}

function renderWarehouse(warehouse) {
  const maxSlots = 50;
  warehouseMax.textContent = maxSlots;
  warehouseCount.textContent = warehouse.length;
  warehouseGrid.innerHTML = "";

  for (let i = 0; i < maxSlots; i++) {
    const slot = document.createElement("div");
    slot.className = "warehouse-slot";

    if (warehouse[i]) {
      const itemData = warehouse[i];
      // 优先从配置表取，兼容旧数据格式
      const itemInfo = itemConfig[itemData.id] || {
        name: itemData.name || itemData.id,
        icon: itemData.icon || ""
      };
      slot.classList.add("filled");
      slot.innerHTML = `
        <img class="item-icon" src="${itemInfo.icon}" alt="${itemInfo.name}">
        ${itemData.count > 1 ? `<span class="item-count">${itemData.count}</span>` : ""}
        <span class="item-name">${itemInfo.name}</span>
      `;
      slot.title = itemInfo.name;
      slot.dataset.itemId = itemData.id;
    }

    warehouseGrid.appendChild(slot);
  }
}

async function openWarehouse() {
  if (!currentUser) return;

  showMessage(warehouseMessage, "正在加载仓库...", "normal");
  const warehouse = await loadWarehouse();
  renderWarehouse(warehouse);
  showMessage(warehouseMessage, "仓库已打开，点击金块升级可以合成更大的金块", "normal");
  warehouseDialog.showModal();
}

function closeWarehouse() {
  warehouseDialog.close();
}

// ========== 金块功能 ==========

async function loadGold() {
  if (!currentUser) return 0;

  try {
    const result = await apiGet("/api/gold");
    return result.gold || 0;
  } catch (error) {
    return 0;
  }
}

async function saveGold(gold) {
  if (!currentUser) return false;

  try {
    const result = await apiRequest("/api/gold", { gold });
    return result.ok;
  } catch (error) {
    return false;
  }
}

function updateGoldDisplay(gold) {
  if (topGoldCount) {
    topGoldCount.textContent = gold;
  }
}

async function moveToInventory() {
  if (!currentUser) return;

  const warehouse = await loadWarehouse();
  const inventory = await loadInventory();
  const maxInventorySlots = 20;

  if (warehouse.length === 0) {
    showMessage(warehouseMessage, "仓库里没有东西可以移", "error");
    return;
  }

  if (inventory.length >= maxInventorySlots) {
    showMessage(warehouseMessage, "背包满了！", "error");
    return;
  }

  // 移第一个物品到背包
  const item = warehouse[0];
  const itemInfo = itemConfig[item.id] || {};

  if (itemInfo.stackable !== false) {
    // 可堆叠
    const existingItem = inventory.find(i => i.id === item.id);
    if (existingItem) {
      existingItem.count += item.count;
    } else {
      if (inventory.length >= maxInventorySlots) {
        showMessage(warehouseMessage, "背包满了！", "error");
        return;
      }
      inventory.push({ ...item });
    }
  } else {
    // 不可堆叠
    if (inventory.length >= maxInventorySlots) {
      showMessage(warehouseMessage, "背包满了！", "error");
      return;
    }
    inventory.push({ ...item });
  }

  warehouse.shift();

  const warehouseSaved = await saveWarehouse(warehouse);
  const inventorySaved = await saveInventory(inventory);

  if (warehouseSaved && inventorySaved) {
    renderWarehouse(warehouse);
    const itemInfo = itemConfig[item.id] || { name: item.id };
    showMessage(warehouseMessage, `已将 ${itemInfo.name} 移到背包`, "success");
  }
}

async function addWarehouseTestItem() {
  if (!currentUser) return;

  const warehouse = await loadWarehouse();
  const maxSlots = 50;

  if (warehouse.length >= maxSlots) {
    showMessage(warehouseMessage, "仓库满了！", "error");
    return;
  }

  // 选苹果（测试用）
  const item = testItems[0];
  const itemInfo = itemConfig[item.id] || {};

  // 检查是否可堆叠
  if (itemInfo.stackable !== false) {
    // 可堆叠：检查是否已有相同物品
    const existingItem = warehouse.find(i => i.id === item.id);
    if (existingItem) {
      existingItem.count += item.count;
    } else {
      if (warehouse.length >= maxSlots) {
        showMessage(warehouseMessage, "仓库满了！", "error");
        return;
      }
      warehouse.push({ ...item });
    }
  } else {
    // 不可堆叠：直接占新格子
    if (warehouse.length >= maxSlots) {
      showMessage(warehouseMessage, "仓库满了！", "error");
      return;
    }
    warehouse.push({ ...item, count: 1 });
  }

  const saved = await saveWarehouse(warehouse);
  if (saved) {
    renderWarehouse(warehouse);
    const itemInfo = itemConfig[item.id] || { name: item.id };
    showMessage(warehouseMessage, `获得了 ${itemInfo.name} x${item.count}！`, "success");
  }
}

// ========== 角色状态切换【修改后的核心代码】 ==========
const character = document.querySelector("#character");
const stateButtons = document.querySelectorAll(".state-btn");

stateButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const state = btn.dataset.state;
    // 清空所有旧状态类
    character.classList.remove("state-idle", "state-hold", "state-walk", "state-attack", "state-gun", "state-shoot");

    if (state === "walk") {
      // 棒球棍行走：仅添加行走类
      character.classList.add("state-walk");
    } else if (state === "gunwalk") {
      // 持枪行走：同时加载 持枪+行走 双类，匹配css .state-walk.state-gun
      character.classList.add("state-gun", "state-walk");
    } else {
      // 闲置/持棍/持枪/开枪
      character.classList.add(`state-${state}`);
    }

    // 按钮激活样式
    stateButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

// ========== 地图功能 ==========

const locationNames = {
  0: "战札营地",
  1: "黑雾森林",
  2: "迷雾沼泽",
  3: "牌塔遗迹"
};

function openMap() {
  if (!currentUser) return;
  mapDialog.showModal();
}

function closeMap() {
  mapDialog.close();
}

function enterLocation(stage) {
  const locationName = locationNames[stage] || "未知地点";
  alert(`即将进入「${locationName}」\n\n（第 ${stage} 站，这个功能还在开发中，敬请期待～）`);
  closeMap();
}

// 地图事件绑定
startAdventureButton.addEventListener("click", openMap);
closeMapButton.addEventListener("click", closeMap);

locationButtons.forEach(node => {
  node.addEventListener("click", () => {
    const stage = node.dataset.stage;
    const isUnlocked = node.classList.contains("unlocked");
    
    if (isUnlocked) {
      enterLocation(stage);
    } else {
      alert("这个地点还没解锁哦～ 先通关前面的关卡吧！");
    }
  });
});

loginTab.addEventListener("click", () => setMode("login"));
registerTab.addEventListener("click", () => setMode("register"));

authForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (!username || !password) {
    showMessage(message, "用户名和密码都要填写哦。", "error");
    return;
  }

  if (mode === "register") {
    register(username, password);
    return;
  }

  login(username, password);
});

profileButton.addEventListener("click", openProfile);
closeProfileButton.addEventListener("click", () => profileDialog.close());

inventoryButton.addEventListener("click", openInventory);
closeInventoryButton.addEventListener("click", closeInventory);
addTestItemButton.addEventListener("click", addTestItem);
moveToWarehouseButton.addEventListener("click", moveToWarehouse);
clearInventoryButton.addEventListener("click", clearInventory);

warehouseButton.addEventListener("click", openWarehouse);
closeWarehouseButton.addEventListener("click", closeWarehouse);
moveToInventoryButton.addEventListener("click", moveToInventory);
addWarehouseItemButton.addEventListener("click", addWarehouseTestItem);

avatarInput.addEventListener("change", () => {
  const file = avatarInput.files[0];

  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    selectedAvatar = reader.result;
    setAvatarElement(profileAvatar, selectedAvatar, currentUser.username);
    showMessage(profileMessage, "头像已预览，记得点击保存修改。", "success");
  });
  reader.readAsDataURL(file);
});

profileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  saveProfile();
});

logoutButton.addEventListener("click", logout);

async function init() {
  if (location.protocol === "file:") {
    setMode("login");
    showAuth();
    showMessage(message, "现在需要通过服务端打开页面：先运行 server.js，再访问 http://localhost:3000", "error");
    return;
  }

  try {
    const session = await apiGet("/api/session");

    if (session.loggedIn && session.user) {
      showDashboard(session.user);
      return;
    }
  } catch {
    showMessage(message, "连接服务端失败：请确认 server.js 已经启动，然后访问 http://localhost:3000", "error");
  }

  setMode("login");
  showAuth();
}

init();