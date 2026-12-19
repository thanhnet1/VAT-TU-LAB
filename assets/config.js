/* =====================================================================
   assets/config.js – CẤU HÌNH VẬT TƯ – TÀI SẢN TRUYỀN DẪN LAB
   ===================================================================== */
(function () {
  'use strict';

  var DEFAULT_TREE_MENU = [
    {
      id: 'truyen-dan-thiet-bi',
      label: 'Truyền dẫn & Thiết bị',
      icon: '📡',
      allowCreate: true,
      defaultGroup: 0,
      children: [
        {
          id: 'thiet-bi-ip',
          label: 'Thiết bị IP',
          icon: '🖧',
          allowCreate: true,
          children: [
            {
              id: 'mx960',
              label: 'MX960',
              icon: '📄',
              matchKeywords: ['mx960', 'mx-960', 'mx 960']
            },
            {
              id: 'mx2000',
              label: 'MX2000',
              icon: '📄',
              matchKeywords: ['mx2000', 'mx-2000', 'mx 2000']
            },
            {
              id: 'mx2008',
              label: 'MX2008',
              icon: '📄',
              matchKeywords: ['mx2008', 'mx-2008', 'mx 2008']
            },
            {
              id: 'thiet-bi-ip-khac',
              label: 'Thiết bị IP khác',
              icon: '📄',
              matchKeywords: ['thiet bi ip khac', 'thiết bị ip khác', 'ip khac', 'ip khác', 'asr9010', 'asr 9010', 'ne40e', 'router', 'switch']
            }
          ]
        },
        {
          id: 'thiet-bi-quang-wdm',
          label: 'Thiết bị Quang / WDM',
          icon: '💡',
          allowCreate: true,
          children: [
            { id: 'xtc10', label: 'XTC10', icon: '📄', matchKeywords: ['xtc10', 'xtc-10'] },
            { id: 'mtc9', label: 'MTC9', icon: '📄', matchKeywords: ['mtc9', 'mtc-9'] },
            { id: 'otc9', label: 'OTC9', icon: '📄', matchKeywords: ['otc9', 'otc-'] },
            { id: 'ciena-5430', label: 'Ciena 5430 / 6500T', icon: '📄', matchKeywords: ['5430', '6500t', '6500'] },
            { id: 'ciena-ome', label: 'Ciena OME', icon: '📄', matchKeywords: ['ome'] },
            { id: 'ciena-bb', label: 'Ciena BB', icon: '📄', matchKeywords: ['ciena bb', 'bb'] },
            { id: 'nokia-bb', label: 'Nokia BB', icon: '📄', matchKeywords: ['nokia', 'bb1', '3kc'] },
            { id: 'hw-6800', label: 'Huawei OSN 6800', icon: '📄', matchKeywords: ['6800', 'hw 6800', 'hw6800', 'pss16', 'pss-16', 'pss-64'] },
            { id: 'hw-8800', label: 'Huawei OSN 8800', icon: '📄', matchKeywords: ['8800', 'hw 8800', 'hw8800', 'osn8800'] },
            { id: 'hw-7500', label: 'Huawei OSN 7500', icon: '📄', matchKeywords: ['7500', 'hw 7500', 'hw7500'] },
            { id: 'hw-3500', label: 'Huawei OSN 3500', icon: '📄', matchKeywords: ['3500', 'hw 3500', 'hw3500'] },
            { id: 'hw-3900', label: 'Huawei OSN 3900', icon: '📄', matchKeywords: ['3900', 'hw 3900', 'hw3900'] },
            { id: 'ribbon-ericson', label: 'Ribbon / Ericsson', icon: '📄', matchKeywords: ['ribbon', 'ericson', 'ericsson', 'mhl3000', 'oms3255', '3255'] },
            { id: 'alcatel-1850-1830', label: 'Alcatel 1850/1830', icon: '📄', matchKeywords: ['alcatel 1850/1830', 'alcatel 1850', 'alcatel 1830', 'alcatel', '1850', '1830', '1660', '1662'] },
            { id: 'truyen-dan-khac', label: 'Truyền dẫn khác', icon: '📄', matchKeywords: ['truyền dẫn khác', 'truyen dan khac'] }
          ]
        },
        {
          id: 'thiet-bi-vsat',
          label: 'Thiết bị VSAT',
          icon: '🛰',
          allowCreate: true,
          children: []
        },
        {
          id: 'thiet-bi-vo-tuyen',
          label: 'Thiết bị Vô tuyến',
          icon: '📶',
          allowCreate: true,
          children: []
        },
        {
          id: 'module-xsp-sfp',
          label: 'Module / XSP / SFP các loại',
          icon: '🔌',
          allowCreate: true,
          matchKeywords: ['module', 'xsp', 'sfp', 'qsfp', 'xfp', 'transceiver', '光模块']
        }
      ]
    },
    {
      id: 'vat-tu-do-luong',
      label: 'Vật tư Đo kiểm',
      icon: '📏',
      allowCreate: true,
      defaultGroup: 1,
      children: []
    },
    {
      id: 'vat-tu-sua-chua',
      label: 'Vật tư Sửa chữa',
      icon: '🛠',
      allowCreate: true,
      defaultGroup: 1,
      children: []
    },
    {
      id: 'vat-tu-khong-ro-nguon-goc',
      label: 'Vật tư Không rõ nguồn gốc',
      icon: '❓',
      allowCreate: true,
      defaultGroup: 1,
      children: []
    },
    {
      id: 'tai-san',
      label: 'Tài sản',
      icon: '🏛',
      allowCreate: true,
      defaultGroup: 1,
      children: [
        {
          id: 'tai-san-co-dinh',
          label: 'Tài sản cố định',
          icon: '📄',
          matchKeywords: ['tài sản cố định', 'tai san co dinh', 'tscd', 'ts cố định', 'ts co dinh']
        },
        {
          id: 'cong-cu-dung-cu',
          label: 'Công cụ dụng cụ',
          icon: '📄',
          matchKeywords: ['công cụ dụng cụ', 'cong cu dung cu', 'ccdc', 'công cụ', 'dụng cụ']
        }
      ]
    }
  ];

  var existing = window.APP_CONFIG || {};
  window.APP_CONFIG = Object.assign({
    title: 'Tài sản – Vật tư Truyền dẫn LAB',
    subtitle: '',
    sourceLabel: 'Nguồn',
    sourceOptions: ['Vật tư', 'Tài sản', 'Đo kiểm', 'Sửa chữa', 'Không rõ nguồn'],
    defaultSource: 'Không rõ nguồn',
    storageKey: 'vat-tu-tai-san-lab-v2',
    groupNames: ['Truyền dẫn & Thiết bị', 'Vật tư & Tài sản khác'],
    sheetRouteMap: {
      'mx-960': 'mx960',
      'mx-2000': 'mx2000',
      'mx-2008': 'mx2008'
    },
    blockRouteMap: {},
    sheetLabels: {
      'alcatel-1850-1830': 'Alcatel 1850/1830',
      'truyen-dan-khac': 'Truyền dẫn khác',
      'tai-san-co-dinh': 'Tài sản cố định',
      'cong-cu-dung-cu': 'Công cụ dụng cụ',
      'mx960': 'MX960',
      'mx2000': 'MX2000',
      'mx2008': 'MX2008',
      'thiet-bi-ip-khac': 'Thiết bị IP khác',
      'module-xsp-sfp': 'Module / XSP / SFP các loại'
    },
    colorMeaning: {},
    maxSearchResults: 400,
    treeMenu: DEFAULT_TREE_MENU
  }, existing, {
    treeMenu: (Array.isArray(existing.treeMenu) && existing.treeMenu.length) ? existing.treeMenu : DEFAULT_TREE_MENU
  });
})();
