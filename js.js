const title = document.getElementById("glitchTitle");
const original = "物质";
const chars = "!@#$%^&*()_+-=[]{}|;:,.<>?/\\ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890";
const glitchPhrases = [
  "来自日本的问候！",
  "模拟出现故障...",
  "20°C 与一片虚无",
  "物质不稳定",
  "你抵达了 ∞",
  "反物质维度...",
  "现实正在崩塌...",
  "万物皆非永恒",
  "星系旋转异常",
  "404：未找到宇宙",
  "矩阵发生故障",
  "模拟已结束",
  "平行世界",
  "时间与空间",
  "穿越时空",
  "现实重置",
  "加载出现问题",
  "错误：未知错误",
  "平行维度",
  "加载出现问题",
  "矩阵发生故障"
];
const tabButtons = document.querySelectorAll(".tabBtn");
const tabContent = document.getElementById("tabContent");

let matter = 0;
let totalMatter = 0;
let maxMatter = 0;
let maxProduction = 0;
let hasDistilledOnce = false;
let distillPoints = 0;
let realityResets = 0;
let realityBoost = 1;

let ticksPerSecond = 10;
let timeUpgradeActive = false;
let realityUpgradesOwned = {
    timeAccelerator: false
  };
let timeBoostCooldownUntil = 0;
let lastActivityTime = Date.now();
let uselessClicks = 0;
let achHoverCount = 0;
let statTabOpened = 0;
let inputBuffer = "";
let lastDistillTime = 0;
let sessionCount = 1;
let lastSessionTime = Date.now();
let clickedAchievementPopup = false;
let manualResetUsed = false;
let typedAntimatter = false;

let distillUpgrades = {
  unlockGen5: false,
  boostGen1: false,
  boostGen2: false,
  boostGen3: false,
  boostGen4: false,
  unlockHardPrestige: false,
  cheaperGens: false,
  starterPack: false,
  costReduction: 1,
  startWithGen1: 0
};
let gen1 = {
  amount: 0,
  cost: 10,
  production: 1
};

const allAchievements = [
  {
    id: "matter100",
    title: "初次起步",
    description: "积累 100 物质",
    condition: () => matter >= 100
  },
  {
    id: "matter1k",
    title: "小小突破",
    description: "积累 1,000 物质",
    condition: () => matter >= 1_000
  },
  {
    id: "matter1m",
    title: "通往百万之路",
    description: "积累 1,000,000 物质",
    condition: () => matter >= 1_000_000
  },
  {
    id: "matter1b",
    title: "接下来只有星辰",
    description: "积累 1,000,000,000 物质",
    condition: () => matter >= 1_000_000_000
  },
  {
    id: "firstDistill",
    title: "纯净！",
    description: "完成第一次蒸馏",
    condition: () => hasDistilledOnce
  },
  {
    id: "fastDistill",
    title: "趁热蒸馏",
    description: "在上次蒸馏后 10 分钟内再次蒸馏",
    condition: () => Date.now() - lastDistillTime < 10 * 60 * 1000 && hasDistilledOnce
  },
  {
    id: "firstReality",
    title: "现实只是幻象",
    description: "完成第一次现实融合",
    condition: () => realityResets >= 1
  },
  {
    id: "comeBack",
    title: "你回来了！",
    description: "关闭标签页后再次打开游戏",
    condition: () => sessionCount > 1
  },
  {
    id: "comeBackNextDay",
    title: "新的一天，新的物质",
    description: "间隔一天后再次进入游戏",
    condition: () => Date.now() - lastSessionTime > 24 * 60 * 60 * 1000
  },
  {
    id: "clickedPopup",
    title: "哇，你赶上了！",
    description: "点击弹出的成就提示",
    condition: () => clickedAchievementPopup === true
  },
  {
    id: "resetStat",
    title: "不——！",
    description: "通过设置手动重置所有进度",
    condition: () => manualResetUsed === true
  },
  {
    id: "typingAntimatter",
    title: "这会有点奇怪",
    description: "输入 'antimatter dimensions'、'измерения антиматерии' 或 '反物质维度'",
    condition: () => typedAntimatter === true
  },
  {
    id: "gainRate10",
    title: "工厂启动",
    description: "达到 10 物质/秒",
    condition: () => getMatterRate() >= 10
  },
  {
    id: "gainRate1000",
    title: "开始认真了",
    description: "达到 1,000 物质/秒",
    condition: () => getMatterRate() >= 1000
  },
  {
    id: "statClicker",
    title: "数字……到处都是数字",
    description: "打开统计标签页 10 次",
    condition: () => statTabOpened >= 10,
    type: "secret"
  },  
  {
    id: "hover50times",
    title: "好奇心旺盛",
    description: "悬停成就 50 次",
    condition: () => achHoverCount >= 50,
    type: "secret"
  },  
  {
    id: "afkMaster",
    title: "静止大师",
    description: "连续 5 分钟什么都不做",
    condition: () => Date.now() - lastActivityTime >= 5 * 60 * 1000,
    type: "secret"
  },  
  {
    id: "clickNothing",
    title: "……然后一片寂静",
    description: "点击屏幕空白处 10 次",
    condition: () => uselessClicks >= 10,
    type: "secret"
  },  
  {
    id: "secretImpossible",
    title: "🕳️ 模拟错误",
    description: "你本不该获得这个...",
    condition: () => Math.floor(Math.random() * 1_000_000_000) === 0,
    type: "secret"
  },
  {
    id: "scienceWrongWay",
    title: "科学走偏了",
    description: "拥有的 3 级生成器多于 1 级生成器",
    condition: () => generators[2].amount > generators[0].amount,
    type: "secret"
  },  
  {
    id: "fullCollection",
    title: "收藏家",
    description: "获得所有其他成就",
    condition: () => Object.values(achievements).filter(Boolean).length === allAchievements.length - 1
  }  
];

let achievements = {};

document.addEventListener("keydown", (e) => {
  inputBuffer = (inputBuffer || "") + e.key.toLowerCase();
  if (inputBuffer.includes("antimatterdimensions") || inputBuffer.includes("измеренияантиматерии") || inputBuffer.includes("反物质维度")) {
    typedAntimatter = true;
  }
  if (inputBuffer.length > 50) inputBuffer = inputBuffer.slice(-50);
});

document.addEventListener("click", (e) => {
  const id = e.target.id;
  lastActivityTime = Date.now();

  if (e.target.classList.contains("ach-popup")) {
    clickedAchievementPopup = true;
  }

  if (!e.target.closest(".modal, .ach-box, button, .tabBtn, section")) {
    uselessClicks++;
  }  

  if (id === "saveNowBtn") {
    saveGame();
    alert("游戏已保存！");
  }

  if (id === "resetBtn") {
    if (confirm("确定要重置所有进度吗？")) {
        matter = 0;
        totalMatter = 0;
        maxMatter = 0;
        maxProduction = 0;
        distillPoints = 0;
        hasDistilledOnce = false;
        matter = 0;
        distillPoints = 0;
        distillUpgrades = {
          boostGen1: false,
          unlockHardPrestige: false
        };
        generators.forEach((g, i) => {
        g.amount = 0;
        g.cost = Math.pow(10, i + 1);
        g.unlocked = i === 0;
        });

        saveGame();
        renderGenerators();
        updateUI();

        achievements = {};
        statTabOpened = 0;
        achHoverCount = 0;
        uselessClicks = 0;
        clickedAchievementPopup = false;
        typedAntimatter = false;
        manualResetUsed = true;
        saveGame();
//      localStorage.removeItem("matterSave");
//      location.reload();
    }
  }

  if (id === "exportBtn") {
    const saveData = localStorage.getItem("matterSave");
    navigator.clipboard.writeText(saveData).then(() => {
      alert("存档已复制到剪贴板！");
    });
  }

  if (id === "importBtn") {
    const importStr = document.getElementById("importField").value;
    try {
      const parsed = JSON.parse(importStr);
      localStorage.setItem("matterSave", JSON.stringify(parsed));
      alert("存档已导入！正在重新加载...");
      location.reload();
    } catch {
      alert("无法导入，格式不正确！");
    }
  }
});

function calculateAchievementBoost() {
  const count = Object.values(achievements).filter(Boolean).length;
  return 1 + 0.1 * count;
}

function formatNumber(num) {
  if (num >= 1e15) return num.toExponential(2).replace("+", "");
  if (num >= 1e15) return (num / 1e15).toFixed(2) + "q";
  if (num >= 1e12) return (num / 1e12).toFixed(2) + "t";
  if (num >= 1e9) return (num / 1e9).toFixed(2) + "b";
  if (num >= 1e6) return (num / 1e6).toFixed(2) + "m";
  if (num >= 1e3) return (num / 1e3).toFixed(2) + "k";
  return Math.floor(num).toString();
}

function updateUI() {
  document.getElementById("matter").textContent = formatNumber(Math.floor(matter));

  generators.forEach((gen, index) => {
    if (!gen.unlocked) return;
  
    const amountEl = document.getElementById(`gen${index}-amount`);
    const priceEl = document.getElementById(`gen${index}-price`);
  
    if (amountEl) amountEl.textContent = `${gen.amount}x`;
    if (priceEl) {
      priceEl.textContent = `价格： ${formatNumber(gen.cost)}`;
      priceEl.classList.remove("affordable", "too-expensive");
      if (matter >= gen.cost) {
        priceEl.classList.add("affordable");
      } else {
        priceEl.classList.add("too-expensive");
      }
    }
  });
  const gen1 = generators[0];
  const boost = calculateTotalBoost();
  const rate = gen1.amount * gen1.baseProduction * boost;
  const rateEl = document.getElementById("matterRate");
  if (rateEl) {
    rateEl.textContent = `生产： ${rate.toFixed(2)}/秒`;
  }
  if (tabContent && tabContent.querySelector("h3")?.textContent === "📊 统计") {
    tabContent.innerHTML = tabs.stats();
  }  
}

function generateMatter() {
  matter += 1;
  updateUI();
}

function buyGenerator() {
  if (matter >= gen1.cost) {
    matter -= gen1.cost;
    gen1.amount++;
    gen1.cost = Math.floor(gen1.cost * 1.5);
    updateUI();
  }
}

setInterval(() => {
  const gen1 = generators[0];
  const boost = calculateTotalBoost();
  const base = distillUpgrades.boostGen1 ? 1.2 : 1;
  const gain = (gen1.amount * gen1.baseProduction * boost * base * realityBoost * calculateAchievementBoost()) / ticksPerSecond;
  totalMatter += gain;
  if (matter > maxMatter) {
    maxMatter = matter;
  }
  if (gain * ticksPerSecond > maxProduction) {
    maxProduction = gain * ticksPerSecond;
  }
  matter += gain;
  allAchievements.forEach(a => {
    if (!achievements[a.id] && a.condition()) {
      achievements[a.id] = true;
      showAchievementPopup(a.title);
    }
  });  
  updateUI();
  updateTimeBoostUI();
}, ticksPerSecond * 10);

function getMatterRate() {
  const gen1 = generators[0];
  const boost = calculateTotalBoost();
  return gen1.amount * gen1.baseProduction * boost * realityBoost * calculateAchievementBoost();
}

function grantTimeBoost(hours) {
  const now = Date.now();
  if (now < timeBoostCooldownUntil) {
    const minutesLeft = Math.ceil((timeBoostCooldownUntil - now) / 60000);
    alert(`时间加速正在冷却中，还需 ${minutesLeft} 分钟。`);
    return;
  }

  const safeHours = Number(hours) || 0;
  const gain = getMatterRate() * safeHours * 60 * 60;
  if (gain <= 0) {
    alert("当前没有自动生产，先购买至少 1 个生成器吧。");
    return;
  }

  matter += gain;
  totalMatter += gain;
  if (matter > maxMatter) maxMatter = matter;
  timeBoostCooldownUntil = now + 60 * 1000;

  spawnClickEffectCenter(`+${formatNumber(gain)} 物质`);
  updateTimeBoostUI();
  updateUI();
  saveGame();
}

function updateTimeBoostUI() {
  const buttons = document.querySelectorAll(".timeSkipBtn");
  if (!buttons.length) return;

  const now = Date.now();
  const isCoolingDown = now < timeBoostCooldownUntil;
  const minutesLeft = Math.ceil((timeBoostCooldownUntil - now) / 60000);

  buttons.forEach(button => {
    button.disabled = isCoolingDown;
    button.title = isCoolingDown ? `冷却剩余 ${minutesLeft} 分钟` : "立即获得对应时长的自动生产收益";
  });

  const hint = document.getElementById("timeBoostHint");
  if (hint) {
    hint.textContent = isCoolingDown
      ? `冷却剩余约 ${minutesLeft} 分钟，稍后可再次领取。`
      : "立即领取离线收益，加快下一次升级。";
  }
}

function saveGame() {
  const saveData = {
    matter,
    totalMatter,
    achievements,
    lastActivityTime,
    statTabOpened,
    achHoverCount,
    uselessClicks,
    lastDistillTime,
    sessionCount,
    lastSessionTime,
    clickedAchievementPopup,
    manualResetUsed,
    typedAntimatter,
    maxMatter,
    maxProduction,
    generators,
    distillPoints,
    distillUpgrades,
    hasDistilledOnce,
    realityResets,
    realityBoost,
    realityUpgradesOwned,
    timeBoostCooldownUntil,
    lastSaved: Date.now()
  };
  localStorage.setItem("matterSave", JSON.stringify(saveData));
  updateLastSavedTime();
  console.log("游戏已保存！");
}

function loadGame() {
  const save = localStorage.getItem("matterSave");
  if (save) {
    const data = JSON.parse(save);

    matter = data.matter || 0;
    totalMatter = data.totalMatter || 0;
    achievements = data.achievements || {};
    lastActivityTime = data.lastActivityTime || Date.now();
    statTabOpened = data.statTabOpened || 0;
    achHoverCount = data.achHoverCount || 0;
    uselessClicks = data.uselessClicks || 0;
    lastDistillTime = data.lastDistillTime || 0;
    sessionCount = data.sessionCount || 1;
    lastSessionTime = data.lastSessionTime || Date.now();
    clickedAchievementPopup = data.clickedAchievementPopup || false;
    manualResetUsed = data.manualResetUsed || false;
    typedAntimatter = data.typedAntimatter || false;
    maxMatter = data.maxMatter || 0;
    maxProduction = data.maxProduction || 0;
    distillPoints = data.distillPoints || 0;
    hasDistilledOnce = data.hasDistilledOnce || false;
    realityResets = data.realityResets || 0;
    realityBoost = data.realityBoost || 1;
    realityUpgradesOwned = { ...realityUpgradesOwned, ...(data.realityUpgradesOwned || {}) };
    timeBoostCooldownUntil = data.timeBoostCooldownUntil || 0;

    if (realityResets > 0) {
        document.getElementById("openRealityShopBtn")?.classList.remove("hidden");
    }      

    if (Array.isArray(data.generators)) {
      generators.forEach((g, i) => {
        if (data.generators[i]) {
          g.amount = data.generators[i].amount || 0;
          g.cost = data.generators[i].cost || Math.pow(10, i + 1);
          g.unlocked = data.generators[i].unlocked || false;
        }
      });
    }

    if (distillUpgrades.unlockGen5) {
        const existingCount = generators.length;
        const maxToAdd = 3;
        for (let i = existingCount; i < existingCount + maxToAdd; i++) {
          generators.push({
            name: `生成器 ${i + 1}`,
            amount: 0,
            cost: Math.pow(10, i + 1),
            unlocked: false
          });
        }
      }
      

    distillUpgrades = data.distillUpgrades || {
      unlockGen5: false,
      startWithGen1: 0,
      boostGen1: false,
      boostGen2: false,
      boostGen3: false,
      boostGen4: false,
      costReduction: 1,
      unlockHardPrestige: false
    };

    if (hasDistilledOnce) {
      document.getElementById("openShopBtn")?.classList.remove("hidden");
    }

    updateUI();
    renderGenerators();
    setTimeout(updateLastSavedTime, 100);
    console.log("游戏已加载！");
  }
}

function openAchievementModal(id) {
  const ach = allAchievements.find(a => a.id === id);
  if (!ach) return;

  const unlocked = achievements[ach.id];
  const isSecret = ach.type === "secret" && !unlocked;

  document.getElementById("achModalTitle").textContent = isSecret ? "???" : ach.title;
  document.getElementById("achModalDesc").textContent = isSecret ? "???" : ach.description;
  document.getElementById("achievementModal").classList.remove("hidden");
}

function closeAchievementModal() {
  document.getElementById("achievementModal").classList.add("hidden");
}

function showAchievementPopup(text) {
  const el = document.createElement("div");
  el.className = "ach-popup";
  el.textContent = `🏆 成就： ${text.length > 40 ? text.slice(0, 40) + '...' : text}`;
  document.getElementById("achievementPopupContainer").appendChild(el);

  spawnAchievementConfetti();

  setTimeout(() => el.remove(), 2500);
}

function spawnAchievementConfetti() {
  const symbols = ['✨', '🌟', '🎉', '💫', '⭐'];
  for (let i = 0; i < 15; i++) {
    const conf = document.createElement("div");
    conf.className = "confetti";
    conf.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    conf.style.position = "fixed";
    conf.style.left = "30px";
    conf.style.top = "40px";
    conf.style.fontSize = `${Math.random() * 10 + 12}px`;
    conf.style.color = `hsl(${Math.random() * 360}, 80%, 70%)`;
    conf.style.zIndex = 999;
    conf.style.pointerEvents = "none";

    const dx = (Math.random() - 0.5) * 200;
    const dy = -Math.random() * 100 - 50;

    conf.animate([
      { transform: "translate(0, 0)", opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 }
    ], {
      duration: 1000,
      easing: "ease-out"
    });

    document.body.appendChild(conf);
    setTimeout(() => conf.remove(), 1000);
  }
}

function calculateDistillPoints() {
    const threshold = 1e5; 
    const base = matter / threshold;
    return base >= 1 ? Math.floor(Math.pow(base, 0.5)) : 0;
}

function nextDistillCost() {
  const threshold = 1e5;
  const currentPoints = calculateDistillPoints();
  const nextTarget = Math.pow(currentPoints + 1, 2) * threshold;
  return nextTarget;
}

function formatNumber(num) {
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
  return Math.floor(num);
}

function updateLastSavedTime() {
  const span = document.getElementById("lastSavedTime");
  if (span) {
    const time = new Date().toLocaleTimeString();
    span.textContent = time;
  }
}

function autoSaveLoop() {
  setInterval(saveGame, 10000);
}

const tabs = {
    prestige: () => {
        const available = calculateDistillPoints();
        const next = nextDistillCost();
      
        let html = `
          <h3>💠 声望：蒸馏</h3>
          <p>你可以获得 <strong>${available}</strong> 蒸馏点数（DP）。</p>
          <p><strong>当前蒸馏点数（DP）：</strong> ${distillPoints}</p>
          <p class="distill-next-cost">下一个 DP 还需： <strong>${formatNumber(next)}</strong> 物质</p>
          <div class="distill-controls">
            <button onclick="performDistill()">蒸馏</button>
            <button class="info-btn" onclick="openDistillInfo()">ℹ️</button>
          </div>
        `;
      
        if (distillUpgrades.unlockHardPrestige) {
          const currentMult = Math.max(1, Math.floor(Math.pow(totalMatter / 1e6, 0.25)));
          html += `
            <h4 style="margin-top: 30px;">🌀 现实融合</h4>
            <p>重置所有进度（包括生成器和蒸馏）</p>
            <p><strong>融合后的生产倍率：</strong> ${currentMult}x</p>
            <div class="distill-controls">
            <button onclick="performRealityReset()">融合现实</button>
            <button class="info-btn" onclick="openRealityInfo()">ℹ️</button>
            </div>
            <p><strong>融合次数：</strong> ${realityResets}</p>
            <p><strong>当前生产加成：</strong> ${realityBoost.toFixed(2)}x</p>
          `;
        }
      
        return html;
      },      
      achievements: () => {
        const unlockedCount = Object.values(achievements).filter(Boolean).length;
        const totalCount = allAchievements.length;
        const percent = Math.floor((unlockedCount / totalCount) * 100);
      
        const grid = allAchievements.map(a => {
          const unlocked = achievements[a.id];
          const isSecret = a.type === "secret" && !unlocked;
          const title = isSecret ? "???" : a.title;
          const symbol = unlocked ? "🏆" : (isSecret ? "❓" : "❔");
      
          return `
            <div class="ach-box ${unlocked ? 'ach-unlocked' : `ach-locked ${isSecret ? 'secret' : ''}`}" 
                 title="${title}" 
                 onclick="openAchievementModal('${a.id}')">
              ${symbol}
            </div>
          `;
        }).join('');
      
        return `
          <h3>🏆 成就</h3>
          <p class="ach-progress-text">${unlockedCount} / ${totalCount} 已获得 (${percent}%)</p>
          <div class="ach-progress-bar">
            <div class="ach-progress-fill" style="width: ${percent}%"></div>
          </div>
          <div class="ach-grid">${grid}</div>
        `;
      },      
    stats: () => {
        let genList = generators.map((g, i) => `<li>${g.name}: ${g.amount}x</li>`).join('');
        return `
          <h3>📊 统计</h3>
          <ul>
            <li><strong>当前物质：</strong> ${formatNumber(Math.floor(matter))}</li>
            <li><strong>累计获得物质：</strong> ${formatNumber(Math.floor(totalMatter))}</li>
            <li><strong>最高物质：</strong> ${formatNumber(Math.floor(maxMatter))}</li>
            <li><strong>最高生产/秒：</strong> ${formatNumber(maxProduction.toFixed(2))}</li>
            <li><strong>生成器总数：</strong> ${formatNumber(generators.reduce((a, g) => a + g.amount, 0))}</li>
            <li><strong>按等级：</strong><ul>${genList}</ul></li>
          </ul>
        `;
      },
    settings: `
      <h3>⚙️ 设置</h3>
      <button id="saveNowBtn">💾 立即保存</button>
      <button id="resetBtn">🗑️ 重置进度</button>
      <button id="exportBtn">📤 导出</button>
      <button id="importBtn">📥 导入</button>
      <input type="text" id="importField" placeholder="粘贴存档" style="width:100%; margin-top: 10px;" />
      <p style="margin-top: 10px;">上次保存： <span id="lastSavedTime">-</span></p>
    `
};

tabButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    tabContent.innerHTML = typeof tabs[tab] === "function" ? tabs[tab]() : tabs[tab];
    if (tab === "stats") statTabOpened++;
  });
});

const generators = [
  { name: "生成器 1", amount: 0, baseProduction: 1, cost: 10, unlocked: true },
  { name: "生成器 2", amount: 0, cost: 100, unlocked: false },
  { name: "生成器 3", amount: 0, cost: 1000, unlocked: false },
  { name: "生成器 4", amount: 0, cost: 10000, unlocked: false },
];

function renderGenerators() {
  const container = document.getElementById("generatorsContainer");
  container.innerHTML = "";

  generators.forEach((gen, index) => {
    if (!gen.unlocked) return;

    const section = document.createElement("section");

    section.innerHTML = `
    <h2>${gen.name}</h2>
    <div class="gen-meta">
      <div class="gen-price" id="gen${index}-price">价格： ${formatNumber(gen.cost)}</div>
      <div class="gen-amount" id="gen${index}-amount">${formatNumber(gen.amount)}x</div>
    </div>
    <div class="generator-buttons">
      <button onclick="buyGenerator(${index}, 1)">购买 1</button>
      <button onclick="buyGenerator(${index}, 10)">购买 10</button>
      <button onclick="buyMaxGenerator(${index})">购买最大</button>
    </div>
    `;

    container.appendChild(section);
  });
}

function buyGenerator(index, amount = 1) {
  const gen = generators[index];
  let bought = 0;

  for (let i = 0; i < amount; i++) {
    if (matter >= gen.cost) {
      matter -= gen.cost;
      gen.amount++;
      gen.cost = Math.floor(gen.cost * 1.5 * distillUpgrades.costReduction);
      bought++;

      if (generators[index + 1] && !generators[index + 1].unlocked) {
        generators[index + 1].unlocked = true;
      }
    } else {
      break;
    }
  }

  if (bought > 0) {
    const gain = `+${bought} ${gen.name}`;
    spawnClickEffectCenter(gain);
  }

  updateUI();
  renderGenerators();
}

function buyMaxGenerator(index) {
  const gen = generators[index];
  let bought = 0;

  while (matter >= gen.cost) {
    matter -= gen.cost;
    gen.amount++;
    gen.cost = Math.floor(gen.cost * 1.5 * distillUpgrades.costReduction);
    bought++;

    if (generators[index + 1] && !generators[index + 1].unlocked) {
      generators[index + 1].unlocked = true;
    }
  }

  if (bought > 0) {
    const msg = `+${bought} ${gen.name}`;
    spawnClickEffectCenter(msg);
  }

  updateUI();
  renderGenerators();
}


function calculateTotalBoost() {
  let totalBoost = 1;
  for (let i = 1; i < generators.length; i++) {
    const baseBoost = Math.pow(1.02, generators[i].amount);

    let mult = 1;
    if (i === 1 && distillUpgrades.boostGen2) mult = 1.2;
    if (i === 2 && distillUpgrades.boostGen3) mult = 1.2;
    if (i === 3 && distillUpgrades.boostGen4) mult = 1.2;

    totalBoost *= baseBoost * mult;
  }
  return totalBoost;
}

document.getElementById("generateMatterBtn").addEventListener("click", (e) => {
  const gen1 = generators[0];
  const boost = calculateTotalBoost();
  const gain = gen1.baseProduction * boost;
  matter += gain;
  updateUI();
  spawnClickEffect(e.clientX, e.clientY, gain);
});

document.querySelectorAll(".timeSkipBtn").forEach(button => {
  button.addEventListener("click", () => grantTimeBoost(button.dataset.hours));
});

function spawnClickEffect(x, y, amount) {
  const el = document.createElement("div");
  el.className = "click-float";
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.textContent = `+${Math.floor(amount)}`;
  document.getElementById("clickEffects").appendChild(el);

  setTimeout(() => {
    el.remove();
  }, 1000);
}

function spawnClickEffectCenter(text) {
  const el = document.createElement("div");
  el.className = "click-float";
  el.style.left = "50%";
  el.style.top = "50%";
  el.style.transform = "translate(-50%, -50%)";
  el.textContent = text;
  document.getElementById("clickEffects").appendChild(el);

  setTimeout(() => {
    el.remove();
  }, 1000);
}

function performDistill() {
  const earned = calculateDistillPoints();
  if (earned < 1) {
    alert("物质不足，无法蒸馏。");
    return;
  }

  if (!hasDistilledOnce) {
    hasDistilledOnce = true;
    const btn = document.getElementById("openShopBtn");
    btn.classList.remove("hidden");
    btn.classList.add("shop-reveal");
  }

  distillPoints += earned;
  matter = 0;
  
  showDistillEffect();
  updateUI();
  renderGenerators();
}

function showDistillEffect() {
  const el = document.getElementById("distillEffect");
  el.classList.remove("hidden");
  setTimeout(() => {
    el.classList.add("hidden");
  }, 1800);
}

function buyUpgrade(id) {
    if (id === 'unlockGen5' && distillPoints >= 12 && !distillUpgrades.unlockGen5) {
        distillPoints -= 12;
        distillUpgrades.unlockGen5 = true;
    }
    
  if (id === 'boostGen1' && distillPoints >= 2 && !distillUpgrades.boostGen1) {
    distillPoints -= 2;
    distillUpgrades.boostGen1 = true;
    document.getElementById("openShopBtn")?.classList.add("shop-reveal");
  }

  if (id === 'boostGen2' && distillPoints >= 3 && !distillUpgrades.boostGen2) {
    distillPoints -= 3;
    distillUpgrades.boostGen2 = true;
  }
  if (id === 'boostGen3' && distillPoints >= 5 && !distillUpgrades.boostGen3) {
    distillPoints -= 5;
    distillUpgrades.boostGen3 = true;
  }
  if (id === 'boostGen4' && distillPoints >= 8 && !distillUpgrades.boostGen4) {
    distillPoints -= 8;
    distillUpgrades.boostGen4 = true;
  }
  
  if (id === 'unlockHardPrestige' && distillPoints >= 10 && !distillUpgrades.unlockHardPrestige) {
    distillPoints -= 10;
    distillUpgrades.unlockHardPrestige = true;
    document.getElementById("openShopBtn")?.classList.add("shop-reveal");
  }

  if (id === 'cheaperGens' && distillPoints >= 15 && !distillUpgrades.cheaperGens) {
    distillPoints -= 15;
    distillUpgrades.cheaperGens = true;
    distillUpgrades.costReduction = 0.9;
    document.getElementById("openShopBtn")?.classList.add("shop-reveal");
  }

  if (id === 'starterPack' && distillPoints >= 6 && !distillUpgrades.cheaperGens) {
    distillPoints -= 6;
    distillUpgrades.starterPack = true;
    distillUpgrades.startWithGen1 = 10;
    document.getElementById("openShopBtn")?.classList.add("shop-reveal");
  }
  
  updateUI();
  updateShopUI();
  tabContent.innerHTML = tabs.prestige?.();
}

document.getElementById("openRealityShopBtn").addEventListener("click", openRealityShop);

function openRealityShop() {
  document.getElementById("realityShopModal").classList.remove("hidden");
  updateRealityShopUI();
}

function closeRealityShop() {
  document.getElementById("realityShopModal").classList.add("hidden");
}

function calculateDistillPoints() {
  return Math.floor(Math.pow(matter / 1e6, 0.5));
}

function openDistillInfo() {
  document.getElementById("infoModal").classList.remove("hidden");
}

function closeDistillInfo() {
  document.getElementById("infoModal").classList.add("hidden");
}

document.getElementById("openShopBtn").addEventListener("click", openShop);

function openShop() {
  document.getElementById("shopModal").classList.remove("hidden");
  updateShopUI();
}

function closeShop() {
  document.getElementById("shopModal").classList.add("hidden");
}

const realityShopUpgrades = [
    {
        id: "timeAccelerator",
        title: "时间加速",
        description: "将每秒刻数从 10 提升到 13，加快整局游戏。",
        cost: 1
    }
  ];

  function buyRealityUpgrade(id) {
  const upgrade = realityShopUpgrades.find(u => u.id === id);
  if (!upgrade || realityUpgradesOwned[id]) return;

  if (realityResets >= upgrade.cost) {
    realityResets -= upgrade.cost;
    realityUpgradesOwned[id] = true;

    if (id === "timeAccelerator") {
      ticksPerSecond += 3;
    }

    updateRealityShopUI();
    updateUI();
    createConfettiEffect();
  }
}

function updateRealityShopUI() {
  const list = document.getElementById("realityShopList");
  if (!list) return;

  list.innerHTML = "";

  realityShopUpgrades.forEach(upg => {
    const isBought = realityUpgradesOwned[upg.id];
    const canBuy = !isBought && realityResets >= upg.cost;
  
    const li = document.createElement("li");
    li.className = `shop-item ${isBought ? 'bought' : canBuy ? 'can-buy' : 'locked'}`;
    li.innerHTML = `
      <div class="shop-price"><strong>${upg.cost} 🌀</strong></div>
      <div class="shop-info">
        <div class="shop-title">${upg.title}</div>
        <div class="shop-desc">${upg.description}</div>
      </div>
    `;
  
    if (canBuy) {
      li.onclick = () => buyRealityUpgrade(upg.id);
    }
  
    list.appendChild(li);
  });
  
  const counter = document.getElementById("realityShopResets");
  if (counter) counter.textContent = realityResets;
}

function updateShopUI() {
  document.getElementById("shopPoints").textContent = distillPoints;
  const list = document.getElementById("shopList");

  const upgrades = [
    {
        id: "unlockGen5",
        title: "新视野",
        description: "解锁 5 级及以上生成器",
        cost: 12
    },      
    {
      id: "boostGen1",
      title: "1 级生成器强化 1.2x",
      description: "永久提高 1 级生成器的产量。",
      cost: 2
    },
    {
      id: "boostGen2",
      title: "2 级生成器加成 1.2x",
      description: "永久提高 2 级生成器的效果。",
      cost: 3
    },
    {
      id: "boostGen3",
      title: "3 级生成器加成 1.2x",
      description: "永久提高 3 级生成器的效果。",
      cost: 5
    },
    {
      id: "boostGen4",
      title: "4 级生成器加成 1.2x",
      description: "永久提高 4 级生成器的效果。",
      cost: 8
    },
    {
      id: "cheaperGens",
      title: "价格压缩",
      description: "所有生成器价格降低 10%。",
      cost: 15
    },
    {
      id: "starterPack",
      title: "双倍开局",
      description: "蒸馏后开局拥有 10 个 1 级生成器。",
      cost: 6
    },
    {
      id: "unlockHardPrestige",
      title: "现实融合",
      description: "解锁带有永久全局加成的硬重置声望。",
      cost: 10
    }
  ];  

  list.innerHTML = "";

  upgrades.forEach(upg => {
    const isBought = distillUpgrades[upg.id];
    const canBuy = !isBought && distillPoints >= upg.cost;
  
    const li = document.createElement("li");
    li.className = `shop-item ${isBought ? 'bought' : canBuy ? 'can-buy' : 'locked'}`;
    li.innerHTML = `
      <div class="shop-price"><strong>${upg.cost} DP</strong></div>
      <div class="shop-info">
        <div class="shop-title">${upg.title}</div>
        <div class="shop-desc">${upg.description}</div>
      </div>
    `;
  
    if (canBuy) {
        li.onclick = () => {
          buyUpgrade(upg.id);
          createConfettiEffect();
        };
      }      
  
    list.appendChild(li);
  });  
}

function createConfettiEffect() {
  const symbols = ['★', '✦', '♦', '✧', '💥'];
  const container = document.getElementById("shopFlashContainer");

  for (let i = 0; i < 30; i++) {
    const confetti = document.createElement("div");
    confetti.className = "confetti";
    confetti.textContent = symbols[Math.floor(Math.random() * symbols.length)];

    const size = Math.random() * 8 + 12;
    const startX = window.innerWidth / 2;
    const offsetX = (Math.random() - 0.5) * 200;
    const color = `hsl(${Math.random() * 360}, 80%, 70%)`;

    confetti.style.left = `${startX + offsetX}px`;
    confetti.style.top = `50%`;
    confetti.style.fontSize = `${size}px`;
    confetti.style.color = color;

    container.appendChild(confetti);

    setTimeout(() => {
      confetti.remove();
    }, 1000);
  }
}

function performRealityReset() {
  if (!confirm("确定要融合现实吗？这会重置所有进度！")) return;

  const vortex = document.getElementById("realityCollapseAnimation");
  vortex.classList.remove("hidden");
  const btn = document.getElementById("openRealityShopBtn");
  btn?.classList.remove("hidden");
  btn?.classList.add("shop-reveal");
  

  setTimeout(() => {
    const currentMult = Math.max(1, Math.floor(Math.pow(totalMatter / 1e6, 0.25)));
    realityResets++;
    realityBoost *= currentMult;

    matter = 0;
    distillPoints = 0;
    distillUpgrades = {
      boostGen1: false,
      unlockHardPrestige: true
    };

    generators.forEach((g, i) => {
      g.amount = 0;
      g.cost = Math.pow(10, i + 1);
      g.unlocked = i === 0;
    });

    if (distillUpgrades.startWithGen1) {
        generators[0].amount = distillUpgrades.startWithGen1;
    }
  
    updateUI();
    renderGenerators();
    saveGame();
    setTimeout(() => {
      vortex.classList.add("hidden");
      alert("你融合了现实。一切……重新开始。但这次带着加成 ✨");
    }, 2000);
  }, 500);
}


function openRealityInfo() {
  document.getElementById("realityInfoModal").classList.remove("hidden");
}

function closeRealityInfo() {
  document.getElementById("realityInfoModal").classList.add("hidden");
}

function glitchTextCycle() {
  const target = glitchPhrases[Math.floor(Math.random() * glitchPhrases.length)];
  const maxLength = Math.max(original.length, target.length);
  let current = Array.from(original.padEnd(maxLength));
  let final = Array.from(target.padEnd(maxLength));
  let index = 0;

  const scrambleInterval = setInterval(() => {
    if (index >= maxLength) {
      clearInterval(scrambleInterval);
      setTimeout(() => unscramble(original, maxLength), 2000);
      return;
    }

    let display = [...current];
    display[index] = chars[Math.floor(Math.random() * chars.length)];
    title.textContent = display.join("");

    setTimeout(() => {
      current[index] = final[index];
      title.textContent = current.join("");
      index++;
    }, 50);
  }, 100);
}

function unscramble(target, length) {
  const maxLength = length; 
  let current = Array.from(title.textContent.padEnd(maxLength));
  let final = Array.from(target.padEnd(maxLength)); 
  let index = 0;

  const unscrambleInterval = setInterval(() => {
    if (index >= maxLength) {
      clearInterval(unscrambleInterval);
      setTimeout(glitchTextCycle, 6000);
      return;
    }

    let display = [...current];
    display[index] = chars[Math.floor(Math.random() * chars.length)];
    title.textContent = display.join("");

    setTimeout(() => {
      current[index] = final[index];
      title.textContent = current.join("");
      index++;
    }, 50);
  }, 100);
}

setTimeout(glitchTextCycle, 4000);
loadGame();
renderGenerators();
updateUI();
autoSaveLoop();
updateRealityShopUI();
updateTimeBoostUI();
