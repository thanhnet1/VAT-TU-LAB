/* =====================================================================
   assets/config.js – CẤU HÌNH VẬT TƯ – TÀI SẢN TRUYỀN DẪN LAB
   ===================================================================== */
(function () {
  'use strict';

  var DEFAULT_TREE_MENU = [
    {
      id: 'thiet-bi',
      label: 'Thiết bị',
      icon: '📡',
      allowCreate: true,
      defaultGroup: 0,
      children: [
        {
          id: 'truyen-dan',
          label: 'Truyền dẫn',
          icon: '💡',
          allowCreate: true,
          children: [
            {
              id: 'infinera',
              label: 'Infinera',
              icon: '📁',
              allowCreate: true,
              children: [
                { id: 'xtc10', label: 'XTC10', icon: '📄', matchKeywords: ['xtc10', 'xtc-10', 'infinera'] },
                { id: 'mtc9', label: 'MTC9', icon: '📄', matchKeywords: ['mtc9', 'mtc-9'] },
                { id: 'otc9', label: 'OTC9', icon: '📄', matchKeywords: ['otc9', 'otc-9', 'otc-'] }
              ]
            },
            {
              id: 'ciena',
              label: 'Ciena',
              icon: '📁',
              allowCreate: true,
              children: [
                { id: 'ciena-5430', label: '5430', icon: '📄', matchKeywords: ['5430', '6500t', '6500', 'ciena 5430'] },
                { id: 'ciena-ome', label: 'OME', icon: '📄', matchKeywords: ['ome', 'ciena ome'] },
                { id: 'ciena-bb', label: 'BB', icon: '📄', matchKeywords: ['ciena bb', 'bb'] }
              ]
            },
            {
              id: 'nokia',
              label: 'Nokia',
              icon: '📁',
              allowCreate: true,
              children: [
                { id: 'nokia-bb', label: 'BB', icon: '📄', matchKeywords: ['nokia', 'bb1', '3kc', 'nokia bb'] }
              ]
            },
            {
              id: 'huawei',
              label: 'Huawei',
              icon: '📁',
              allowCreate: true,
              children: [
                { id: 'hw-8800', label: 'HW8800', icon: '📄', matchKeywords: ['8800', 'hw 8800', 'hw8800', 'osn8800'] },
                { id: 'hw-7500', label: 'HW7500', icon: '📄', matchKeywords: ['7500', 'hw 7500', 'hw7500', 'osn7500'] },
                { id: 'hw-3500', label: 'HW3500', icon: '📄', matchKeywords: ['3500', 'hw 3500', 'hw3500', 'osn3500'] },
                { id: 'hw-6800', label: 'HW6800', icon: '📄', matchKeywords: ['6800', 'hw 6800', 'hw6800', 'pss16', 'pss-16', 'pss-64'] },
                { id: 'hw-3900', label: 'HW3900', icon: '📄', matchKeywords: ['3900', 'hw 3900', 'hw3900', 'osn3900'] },
                { id: 'hw-9500', label: 'HW9500', icon: '📄', matchKeywords: ['9500', 'hw 9500', 'hw9500', 'osn9500'] }
              ]
            },
            {
              id: 'ribbon-ericson',
              label: 'Ribbon / Ericson',
              icon: '📄',
              matchKeywords: ['ribbon', 'ericson', 'ericsson', 'mhl3000', 'oms3255', '3255']
            },
            {
              id: 'alcatel',
              label: 'Alcatel',
              icon: '📁',
              allowCreate: true,
              children: [
                { id: 'alcatel-1850-1830', label: '1850/1830', icon: '📄', matchKeywords: ['alcatel 1850/1830', 'alcatel 1850', 'alcatel 1830', '1850', '1830'] },
                { id: 'alcatel-1662-1660', label: '1662/1660', icon: '📄', matchKeywords: ['alcatel 1662/1660', 'alcatel 1662', 'alcatel 1660', '1662', '1660'] }
              ]
            },
            {
              id: 'truyen-dan-khac',
              label: 'Truyền dẫn khác',
              icon: '📄',
              matchKeywords: ['truyền dẫn khác', 'truyen dan khac', 'alcatel']
            }
          ]
        },
        {
          id: 'thiet-bi-ip',
          label: 'IP',
          icon: '🖧',
          allowCreate: true,
          children: [
            {
              id: 'juniper',
              label: 'Juniper',
              icon: '📁',
              allowCreate: true,
              children: [
                { id: 'mx960', label: 'MX960', icon: '📄', matchKeywords: ['mx960', 'mx-960', 'mx 960'] },
                { id: 'mx2008', label: 'MX2008', icon: '📄', matchKeywords: ['mx2008', 'mx-2008', 'mx 2008'] },
                { id: 'mx2000', label: 'MX2000', icon: '📄', matchKeywords: ['mx2000', 'mx-2000', 'mx 2000'] }
              ]
            },
            {
              id: 'cisco',
              label: 'Cisco',
              icon: '📄',
              matchKeywords: ['cisco', 'asr9010', 'asr 9010', 'ncs', 'catalyst']
            },
            {
              id: 'thiet-bi-ip-khac',
              label: 'IP khác',
              icon: '📄',
              matchKeywords: ['thiet bi ip khac', 'thiết bị ip khác', 'ip khac', 'ip khác', 'ne40e', 'router', 'switch']
            }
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
          id: 'module-sfp-xfp-cfp',
          label: 'Module / SFP, XFP, CFP các loại',
          icon: '🔌',
          allowCreate: true,
          matchKeywords: ['module', 'xsp', 'sfp', 'qsfp', 'xfp', 'cfp', 'transceiver', '光模块']
        }
      ]
    },
    {
      id: 'vat-tu-do-luong',
      label: 'Vật tư đo kiểm',
      icon: '📏',
      allowCreate: true,
      defaultGroup: 1,
      children: []
    },
    {
      id: 'vat-tu-sua-chua',
      label: 'Vật tư sửa chữa',
      icon: '🛠',
      allowCreate: true,
      defaultGroup: 1,
      children: []
    },
    {
      id: 'vat-tu-khong-ro-nguon-goc',
      label: 'Vật tư khác / Không rõ nguồn gốc',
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
    storageKey: 'vat-tu-tai-san-lab-v3',
    groupNames: ['Thiết bị', 'Vật tư & Tài sản khác'],
    sheetRouteMap: {
      'mx-960': 'mx960',
      'mx-2000': 'mx2000',
      'mx-2008': 'mx2008',
      'module-xsp-sfp': 'module-sfp-xfp-cfp',
      'thiet-bi-quang-wdm': 'truyen-dan',
      'truyen-dan-thiet-bi': 'thiet-bi',
      'ciena-5430': 'ciena-5430',
      'hw-6800': 'hw-6800',
      'hw-8800': 'hw-8800',
      'hw-7500': 'hw-7500',
      'hw-3500': 'hw-3500',
      'hw-3900': 'hw-3900',
      'hw-9500': 'hw-9500'
    },
    blockRouteMap: {},
    sheetLabels: {
      'xtc10': 'XTC10',
      'mtc9': 'MTC9',
      'otc9': 'OTC9',
      'ciena-5430': '5430',
      'ciena-ome': 'OME',
      'ciena-bb': 'BB',
      'nokia-bb': 'Nokia BB',
      'hw-8800': 'HW8800',
      'hw-7500': 'HW7500',
      'hw-3500': 'HW3500',
      'hw-6800': 'HW6800',
      'hw-3900': 'HW3900',
      'hw-9500': 'HW9500',
      'ribbon-ericson': 'Ribbon / Ericson',
      'alcatel-1850-1830': 'Alcatel 1850/1830',
      'alcatel-1662-1660': 'Alcatel 1662/1660',
      'truyen-dan-khac': 'Truyền dẫn khác',
      'mx960': 'MX960',
      'mx2008': 'MX2008',
      'mx2000': 'MX2000',
      'cisco': 'Cisco',
      'thiet-bi-ip-khac': 'IP khác',
      'module-sfp-xfp-cfp': 'Module / SFP, XFP, CFP các loại',
      'tai-san-co-dinh': 'Tài sản cố định',
      'cong-cu-dung-cu': 'Công cụ dụng cụ',
      'vt-ts-dieu-chuyen': 'Vật tư - tài sản điều chuyển'
    },
    colorMeaning: {},
    maxSearchResults: 400,
    treeMenu: DEFAULT_TREE_MENU
  }, existing, {
    treeMenu: (Array.isArray(existing.treeMenu) && existing.treeMenu.length) ? existing.treeMenu : DEFAULT_TREE_MENU
  });
})();
