(() => {
  'use strict';
  const C=window.LockScope, example=window.LOCKSCOPE_EXAMPLES, $=id=>document.getElementById(id);
  const I={
    ru:{
      offline:'ЛОКАЛЬНО',eyebrow:'ПРОВЕРКА ЗАВИСИМОСТЕЙ / 01',headline:'Что изменилось в lockfile?',
      lede:'Сравни две версии npm lockfile. Отдели обычное обновление от смены источника, целостности и новых установочных скриптов.',
      introPrivacy:'Файлы остаются на устройстве. Без аккаунта, API и отправки кода.',snapshots:'Два снимка',example:'Демо',clear:'Очистить',
      before:'До',after:'После',beforeDesc:'Базовый снимок',afterDesc:'Новый снимок',none:'Не выбран файл',
      selectFile:'Выбрать файл',paste:'Вставить JSON',pasteLabel:'Текст lockfile',applyPaste:'Принять текст',
      compare:'Сравнить снимки',inputHelp:'package-lock.json или npm-shrinkwrap.json v2/v3 · до 8 МБ каждый · можно перетащить',
      report:'Результат проверки',noResult:'Сначала загрузи два снимка и сравни их.',attention:'СТОИТ ПРОВЕРИТЬ',
      attentionNote:'Сигналы из метаданных, не вердикт о безопасности.',changedLocations:'Места установки: A → B',
      versions:'Изменения версий',addedRemoved:'Добавлено / удалено',metadata:'Метаданные',rootSpecs:'Спецификации корня',
      workspaces:'Изменено workspace-записей',scopeNote:'Одна строка соответствует месту установки, локальной записи workspace или отдельной спецификации корня. Перемещения показаны как добавление и удаление.',
      all:'Все',review:'Проверить',info:'Инфо',typeFilter:'Тип изменения',scopeFilter:'Область',search:'Поиск пакета…',
      changes:'ИЗМЕНЕНИЯ',prev:'Назад',next:'Далее',chooseRow:'Выбери изменение, чтобы увидеть причину.',
      export:'Забрать отчёт',exportNote:'Экспортирует весь отчёт. По умолчанию имена и пути скрыты. URL, значения integrity и исходные спецификации не экспортируются. Проверь отчёт перед отправкой.',
      includeNames:'Включить имена и пути',footer:'Не сканирует CVE, не проверяет содержимое пакетов, не запускает npm.',
      demoBadge:'ДЕМО · ВЫМЫШЛЕННЫЕ ДАННЫЕ',mixedBadge:'СМЕШАННЫЙ СНИМОК: ЕСТЬ ДЕМО',localBadge:'ЛОКАЛЬНЫЕ ФАЙЛЫ',
      pastedName:'Вставленный JSON',reading:'Чтение…',ready:'Готов',locationShort:'мест',compared:'Сравнение готово. Никаких загрузок.',
      demoReady:'Открыт вымышленный пример. Для своего проекта замени оба снимка.',
      empty:'Нет изменений отслеживаемых полей.',noMatch:'По этому фильтру ничего не найдено.',
      selectBoth:'Нужны два корректных снимка. Ничего не отправлялось.',
      changedInput:'Снимок обновлён. Нажми «Сравнить снимки».',
      invalidOne:'Снимок не принят:',needOne:'Выбери ровно один файл для этого поля.',
      typeAll:'Все типы',scopeAll:'Все области',of:'из',rowCount:'строк',version:'Версия',
      source:'Источник',integrity:'Integrity',script:'Скрипт установки',license:'Лицензия (метаданные)',flags:'Метки',present:'есть',absent:'нет',
      yes:'да',no:'нет',packageName:'Имя в метаданных',engineNode:'Node engine',engineNpm:'npm engine',edgeCount:'Объявлено зависимостей',edgeDelta:'Изменённые спецификации записи',notApplicable:'—',notPresent:'Нет в этом снимке',scope:'Область',signalHeading:'ПОЧЕМУ ЭТО В СПИСКЕ',
      detailNote:'Сверь изменение с исходным lockfile и задачей обновления. LockScope не подтверждает происхождение, лицензию, безопасность или корректность установки.',
      rootDeclNote:'Это отдельная запись из корневых dependencies-полей. Она не доказывает, какое место установки фактически используется.',
      exportsafe:'Отчёт подготовлен без имён и путей.',exportidentified:'Отчёт подготовлен с именами и путями. Проверь перед отправкой.',
      exportWarn:'Имена пакетов и относительные пути могут быть конфиденциальны.',
      goBack:'К списку ↑',declKindShort:'группа',declSpecShort:'спец.',kind:{
        added:'Добавление',removed:'Удаление',version:'Версия',metadata:'Метаданные',declaration:'Спецификация'
      },
      areas:{'root-direct':'Прямой: корень','workspace-direct':'Прямой: workspace','workspace':'Запись workspace','workspace-link':'Ссылка workspace','other':'Транзитивное / прочее','root-declaration':'Спецификация корня'},
      origins:{'npm-registry':'npm registry (HTTPS)','https-external':'Внешний HTTPS','http':'HTTP','git':'Git','local':'Локальный источник','workspace-link':'Ссылка workspace','absent':'Не указано','unknown':'Другой / неизвестно'},
      decl:{dependencies:'Зависимость',devDependencies:'Для разработки',optionalDependencies:'Необязательная',peerDependencies:'Peer'},
      flagNames:{dev:'dev',optional:'optional',devOptional:'devOptional',peer:'peer',inBundle:'bundle',link:'link',hasInstallScript:'install script',hasShrinkwrap:'shrinkwrap'},
      delta:{major:'major',minor:'minor',patch:'patch',pre:'prerelease',build:'build',other:'версия изменена',same:'—'},
      errors:{TOO_LARGE:'Файл больше 8 МБ.',READ_ERROR:'Не получилось прочитать файл.',INVALID_ENCODING:'Файл не является корректным UTF-8.',INVALID_JSON:'Некорректный JSON.',UNSUPPORTED_VERSION:'Поддерживаются только lockfileVersion 2 и 3.',NO_PACKAGES:'В lockfile нет объекта packages.',TOO_MANY_ENTRIES:'Больше 50 000 записей packages.',NO_ROOT:'Нет корневой записи packages[""]. Возможно, это скрытый lockfile из node_modules.',INVALID_DECLARATION:'Некорректное поле зависимостей.',INVALID_PATH:'Неподдерживаемый относительный путь записи packages.',INVALID_ENTRY:'Некорректные или неподдерживаемые метаданные записи.'},
      signals:{
        'location-added':['Новое место установки','В новом снимке появился этот путь. Это не обязательно новый уникальный пакет.'],
        'location-removed':['Место установки удалено','Путь отсутствует в новом снимке; пакет мог остаться в другом месте.'],
        'version-major':['Изменился major','Проверь совместимость и release notes. Номер версии не гарантирует характер изменений.'],
        'version-minor':['Изменился minor','Сверь новый номер с ожидаемым обновлением.'],
        'version-patch':['Изменился patch','Сверь новый номер с ожидаемым обновлением.'],
        'version-pre':['Изменилась prerelease-метка','Версия может иметь другой порядок SemVer при той же основной тройке.'],
        'version-build':['Изменилась build-метка','Приоритет SemVer не изменился.'],
        'version-unknown':['Изменилась нечисловая / отсутствующая версия','Нельзя надёжно сравнить по SemVer: проверь исходный lockfile.'],
        'version-downgrade':['Версия стала ниже','Убедись, что понижение было задумано.'],
        'source-switch':['Изменился источник','Сменились категория/адрес источника либо resolved при той же версии. Точное значение здесь скрыто.'],
        'source-changed':['Изменился resolved','Новый адрес при той же категории и происхождении; часто это обычное обновление версии.'],
        'source-external':['Новый внешний/нестандартный источник','Проверь, разрешён ли такой источник. Зеркало, Git или локальный файл могут быть легитимны.'],
        'credential-hint':['Признак данных доступа в источнике','Проверь resolved в собственном файле перед публикацией. Не экспортируется сам адрес.'],
        'integrity-lost':['Integrity исчез','Раньше значение было, теперь его нет. Проверь причину изменения lockfile.'],
        'integrity-added':['Integrity появился','Раньше поле отсутствовало. Значение не проверялось.'],
        'integrity-same-version':['Integrity изменился при той же версии','Проверь происхождение артефакта и причину пересоздания lockfile. Это не доказательство подмены.'],
        'integrity-changed':['Integrity изменился','При смене версии это может быть ожидаемо. Содержимое артефакта не проверялось.'],
        'integrity-missing':['У новой registry-записи нет integrity','Поле отсутствует в снимке. Контроль содержимого не выполнялся.'],
        'install-script-added':['Добавлен флаг установочного скрипта','Lockfile сообщает о lifecycle-скрипте. Его содержимое и поведение не проверены.'],
        'install-script-removed':['Флаг установочного скрипта исчез','Это изменение метаданных, не доказательство отсутствия выполняемого кода.'],
        'license-changed':['Метаданные лицензии изменились','Проверь полную лицензию пакета. LockScope не трактует лицензионные обязательства.'],
        'engine-changed':['Требования к Node/npm изменились','Проверь версии в локальном окружении и CI.'],
        'platform-changed':['Ограничения платформы изменились','Сверь поля os, cpu и libc для поддерживаемых платформ.'],
        'flags-changed':['Изменились метки зависимости','Проверь dev, optional, peer или bundled-метки.'],
        'link-changed':['Изменился признак link','Сверь переход между обычной записью и ссылкой workspace.'],
        'shrinkwrap-changed':['Изменился hasShrinkwrap','Проверь способ фиксации вложенных зависимостей.'],
        'deprecated-added':['Появилась отметка deprecated','Из пакета пришли метаданные об устаревании; сообщение скрыто.'],
        'deprecated-changed':['Отметка deprecated изменилась','Сверь метаданные пакета.'],
        'alias-changed':['Изменилось имя пакета в метаданных','Может быть изменением alias или явного поля name.'],
        'edges-changed':['Изменились объявленные зависимости','Сменились поля dependencies/dev/optional/peer записи; разрешение полного графа не выполняется.'],
        'scope-changed':['Изменилась область записи','Изменился тип root/workspace/прочей записи на основании установочного пути и деклараций.'],
        'decl-kind':['Изменился тип спецификации','Зависимость могла перейти из dev в runtime или другую группу.'],
        'decl-spec':['Изменилась спецификация корня','Сверь изменившийся диапазон или указатель. Сложные значения скрыты.'],
        'decl-nonsemver':['Спецификация сложного вида','Точное значение скрыто, особенно для Git, file или нестандартных спецификаций.'],
        'decl-added':['Корень объявляет новую зависимость','Проверь, зачем новая прямая спецификация нужна.'],
        'decl-removed':['Корень больше не объявляет зависимость','Она может сохраниться в графе транзитивно.']
      }
    },
    en:{
      offline:'LOCAL ONLY',eyebrow:'DEPENDENCY REVIEW / 01',headline:'What changed in the lockfile?',
      lede:'Compare two npm lockfile snapshots. Separate routine updates from source changes, integrity changes and new install-script flags.',
      introPrivacy:'Files stay on your device. No account, API or code upload.',snapshots:'Two snapshots',example:'Demo',clear:'Clear',
      before:'Before',after:'After',beforeDesc:'Base snapshot',afterDesc:'New snapshot',none:'No file selected',
      selectFile:'Choose file',paste:'Paste JSON',pasteLabel:'Lockfile text',applyPaste:'Use text',
      compare:'Compare snapshots',inputHelp:'package-lock.json or npm-shrinkwrap.json v2/v3 · up to 8 MB each · drag and drop',
      report:'Review results',noResult:'Load two snapshots and compare them.',attention:'WORTH REVIEWING',
      attentionNote:'Metadata signals, not a verdict about security.',changedLocations:'Install locations: A → B',
      versions:'Version changes',addedRemoved:'Added / removed',metadata:'Metadata',rootSpecs:'Root declarations',
      workspaces:'Changed workspace records',scopeNote:'A row is one install location, local workspace record or separate root declaration. Moves appear as an addition and removal.',
      all:'All',review:'Review',info:'Info',typeFilter:'Change type',scopeFilter:'Scope',search:'Search packages…',
      changes:'CHANGES',prev:'Previous',next:'Next',chooseRow:'Select a change to inspect its evidence.',
      export:'Take the report',exportNote:'Exports the whole report. Names and paths are hidden by default. URLs, integrity values and raw specs are never exported. Review before sharing.',
      includeNames:'Include names and paths',footer:'No CVE scanning, package-content verification or npm execution.',
      demoBadge:'DEMO · SYNTHETIC DATA',mixedBadge:'MIXED SNAPSHOT: INCLUDES DEMO',localBadge:'LOCAL FILES',
      pastedName:'Pasted JSON',reading:'Reading…',ready:'Ready',locationShort:'locations',compared:'Comparison ready. Nothing uploaded.',
      demoReady:'A synthetic example is open. Replace both snapshots for your own project.',
      empty:'No tracked fields changed.',noMatch:'No changes match this filter.',
      selectBoth:'Two valid snapshots are required. Nothing has been uploaded.',
      changedInput:'Snapshot updated. Select “Compare snapshots”.',
      invalidOne:'Snapshot rejected:',needOne:'Choose exactly one file for this slot.',
      typeAll:'All types',scopeAll:'All scopes',of:'of',rowCount:'rows',version:'Version',
      source:'Source',integrity:'Integrity',script:'Install script',license:'License metadata',flags:'Flags',present:'present',absent:'absent',
      yes:'yes',no:'no',packageName:'Package name metadata',engineNode:'Node engine',engineNpm:'npm engine',edgeCount:'Declared dependencies',edgeDelta:'Changed record declarations',notApplicable:'—',notPresent:'Not in this snapshot',scope:'Scope',signalHeading:'WHY IT IS LISTED',
      detailNote:'Check the original lockfile and the intended update. LockScope does not verify provenance, license terms, security or the correctness of installation.',
      rootDeclNote:'A separate record from the root declarations. It does not prove which install location is actually used.',
      exportsafe:'Report prepared without package names and paths.',exportidentified:'Report prepared with names and paths. Review it before sharing.',
      exportWarn:'Package names and relative paths can be confidential.',
      goBack:'Back to list ↑',declKindShort:'type',declSpecShort:'spec',kind:{added:'Added',removed:'Removed',version:'Version',metadata:'Metadata',declaration:'Declaration'},
      areas:{'root-direct':'Root direct','workspace-direct':'Workspace direct','workspace':'Workspace record','workspace-link':'Workspace link','other':'Transitive / other','root-declaration':'Root declaration'},
      origins:{'npm-registry':'npm registry (HTTPS)','https-external':'External HTTPS','http':'HTTP','git':'Git','local':'Local source','workspace-link':'Workspace link','absent':'Not specified','unknown':'Other / unknown'},
      decl:{dependencies:'Dependency',devDependencies:'Development',optionalDependencies:'Optional',peerDependencies:'Peer'},
      flagNames:{dev:'dev',optional:'optional',devOptional:'devOptional',peer:'peer',inBundle:'bundle',link:'link',hasInstallScript:'install script',hasShrinkwrap:'shrinkwrap'},
      delta:{major:'major',minor:'minor',patch:'patch',pre:'prerelease',build:'build',other:'version changed',same:'—'},
      errors:{TOO_LARGE:'File exceeds 8 MB.',READ_ERROR:'The file could not be read.',INVALID_ENCODING:'The file is not valid UTF-8.',INVALID_JSON:'Invalid JSON.',UNSUPPORTED_VERSION:'Only lockfileVersion 2 and 3 are supported.',NO_PACKAGES:'The lockfile is missing its packages object.',TOO_MANY_ENTRIES:'More than 50,000 package records.',NO_ROOT:'Missing packages[""]. This may be a hidden lockfile from node_modules.',INVALID_DECLARATION:'Invalid dependency declaration.',INVALID_PATH:'Unsupported relative packages path.',INVALID_ENTRY:'Invalid or unsupported package metadata.'},
      signals:{
        'location-added':['New install location','This path is now in the snapshot. It need not be a new unique package.'],
        'location-removed':['Install location removed','This path is absent, but the package may remain elsewhere.'],
        'version-major':['Major number changed','Check compatibility and release notes. The number alone does not establish a breaking change.'],
        'version-minor':['Minor number changed','Check that this matches the intended update.'],
        'version-patch':['Patch number changed','Check that this matches the intended update.'],
        'version-pre':['Prerelease marker changed','SemVer precedence can change without a different numeric triple.'],
        'version-build':['Build marker changed','SemVer precedence is unchanged.'],
        'version-unknown':['Unrecognized / missing version changed','SemVer comparison is not reliable. Check the original lockfile.'],
        'version-downgrade':['Version decreased','Make sure the downgrade was intended.'],
        'source-switch':['Source changed','Source class, origin, or same-version resolved value changed. The raw value is hidden.'],
        'source-changed':['Resolved changed','A different address in the same source class and origin; often a routine version update.'],
        'source-external':['New external/nonstandard source','Check whether this source is expected. Mirrors, Git and local files may be legitimate.'],
        'credential-hint':['Possible access data in source','Inspect resolved in your own file before sharing. The address itself is not exported.'],
        'integrity-lost':['Integrity removed','The field previously had a value but now does not. Review the reason for the lockfile change.'],
        'integrity-added':['Integrity added','Previously absent. The value was not verified.'],
        'integrity-same-version':['Integrity changed for same version','Check artifact provenance and why the lockfile was rebuilt. This is not proof of tampering.'],
        'integrity-changed':['Integrity changed','This may be normal after a version update. Package content was not verified.'],
        'integrity-missing':['New registry entry has no integrity','The field is absent. Package content has not been checked.'],
        'install-script-added':['Install-script flag added','The lockfile declares a lifecycle script. Its contents and behavior were not examined.'],
        'install-script-removed':['Install-script flag removed','Metadata change, not proof installation runs no code.'],
        'license-changed':['License metadata changed','Check the full license of the package. This tool does not interpret legal obligations.'],
        'engine-changed':['Node/npm requirements changed','Check your local and CI versions.'],
        'platform-changed':['Platform restrictions changed','Review os, cpu and libc for supported platforms.'],
        'flags-changed':['Dependency flags changed','Review dev, optional, peer and bundled flags.'],
        'link-changed':['Link flag changed','Review the transition between a normal entry and workspace link.'],
        'shrinkwrap-changed':['hasShrinkwrap changed','Review how nested dependencies are pinned.'],
        'deprecated-added':['Deprecation marker added','The package metadata marks it deprecated; the message is hidden.'],
        'deprecated-changed':['Deprecation metadata changed','Review the package metadata.'],
        'alias-changed':['Package name metadata changed','This may reflect an alias or explicit name field.'],
        'edges-changed':['Declared dependency edges changed','Entry dependencies/dev/optional/peer fields changed; no full graph resolution was performed.'],
        'scope-changed':['Record scope changed','Root/workspace/other classification changed based on location and declarations.'],
        'decl-kind':['Declaration type changed','A dependency may have moved from dev to runtime or another group.'],
        'decl-spec':['Root specification changed','Review the changed range or pointer. Complex values are hidden.'],
        'decl-nonsemver':['Complex declaration spec','The exact value is hidden, notably Git, file or other complex specs.'],
        'decl-added':['Root declares a new dependency','Check why the new direct declaration is needed.'],
        'decl-removed':['Root no longer declares a dependency','It may remain in the graph transitively.']
      }
    }
  };
  const PAGE=25;
  const reviewCodes=new Set(['version-major','version-downgrade','version-unknown','source-switch','source-external','credential-hint','integrity-lost','integrity-same-version','integrity-missing','install-script-added','license-changed','engine-changed','platform-changed','link-changed','alias-changed','decl-kind','decl-nonsemver','decl-added','decl-removed','deprecated-added']);
  const initialSlot=()=>({snapshot:null,kind:null,filename:null,error:null,reading:false,token:0});
  let slots={before:initialSlot(),after:initialSlot()},lang='ru',report=null,severity='all',page=1,selected=null,inputMessage='inputHelp',messageSlot=null;
  const t=()=>I[lang];
  function node(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=String(text);return x}
  function replace(target,...children){target.replaceChildren(...children)}
  function showMessage(key,slot=null){
    inputMessage=key;messageSlot=slot;
    const message=t()[key]||'';
    const err=messageSlot&&slots[messageSlot].error;
    $('inputState').textContent=err?t()[messageSlot]+': '+t().invalidOne+' '+(t().errors[err]||t().errors.READ_ERROR):message;
    $('inputState').classList.toggle('error',!!err||key==='selectBoth'||key==='needOne');
  }
  function slotUI(slot){
    const s=slots[slot],status=$(slot+'Status'),f=$(slot+'Filename');
    let displayFilename=s.kind==='paste'?t().pastedName:s.filename||t().none;
    f.textContent=displayFilename;f.title=displayFilename;
    status.textContent=s.reading?t().reading:s.snapshot?t().ready+' · v'+s.snapshot.lockfileVersion+' · '+s.snapshot.locationCount+' '+t().locationShort:s.error?'!':'';
    status.style.color=s.error?'var(--danger)':'';
  }
  function fillOptions(element,choices,selectedValue){
    const options=Object.entries(choices).map(([v,label])=>{const o=node('option','',label);o.value=v;return o});
    replace(element,...options);if(options.some(o=>o.value===selectedValue))element.value=selectedValue;
  }
  function renderLanguage(){
    document.documentElement.lang=lang;
    document.querySelectorAll('[data-i]').forEach(x=>{const key=x.dataset.i;if(typeof t()[key]==='string')x.textContent=t()[key]});
    for(const l of ['ru','en']){const b=$(l==='ru'?'langRu':'langEn');b.classList.toggle('active',lang===l);b.setAttribute('aria-pressed',String(lang===l))}
    const f=$('search');f.placeholder=t().search;f.setAttribute('aria-label',t().search);
    $('rows').setAttribute('aria-label',t().changes);
    fillOptions($('typeFilter'),{all:t().typeAll,...t().kind},$('typeFilter').value||'all');
    fillOptions($('scopeFilter'),{all:t().scopeAll,...t().areas},$('scopeFilter').value||'all');
    for(const slot of ['before','after'])slotUI(slot);
    $('severityTabs')?.setAttribute('aria-label',t().attention);
    setText('exportState',$('includeNames').checked?t().exportWarn:'');
    showMessage(inputMessage,messageSlot);
    renderReport();
  }
  function hideReport(){
    report=null;selected=null;page=1;severity='all';
    $('includeNames').checked=false;$('exportState').textContent='';
    renderReport();
  }
  function beginInput(slot,name,kind){
    const s=slots[slot];s.token++;s.filename=name;s.kind=kind;s.error=null;s.snapshot=null;s.reading=true;
    hideReport();slotUI(slot);showMessage('inputHelp');return s.token;
  }
  function completeInput(slot,token,text){
    const s=slots[slot];if(s.token!==token)return;
    try{s.snapshot=C.parseLock(text);s.error=null;showMessage('changedInput')}
    catch(e){s.snapshot=null;s.error=e?.code??'READ_ERROR';showMessage('invalidOne',slot)}
    s.reading=false;slotUI(slot);
  }
  async function loadFile(slot,file){
    const token=beginInput(slot,file.name,'file');
    try{
      if(file.size>C.MAX_BYTES){const e=new Error('TOO_LARGE');e.code='TOO_LARGE';throw e}
      const fileBytes=await file.arrayBuffer();let content;try{content=new TextDecoder('utf-8',{fatal:true}).decode(fileBytes)}catch{const e=new Error('INVALID_ENCODING');e.code='INVALID_ENCODING';throw e}
      completeInput(slot,token,content);
    }catch(e){if(slots[slot].token===token){slots[slot].error=e?.code??'READ_ERROR';slots[slot].reading=false;slotUI(slot);showMessage('invalidOne',slot)}}
  }
  function reset(){
    for(const slot of ['before','after']){
      const token=slots[slot].token+1;slots[slot]=initialSlot();slots[slot].token=token;
      $(slot+'File').value='';$(slot+'Paste').value='';$(slot+'PasteBox').hidden=true;$(slot+'PasteToggle').setAttribute('aria-expanded','false');
      slotUI(slot);
    }
    $('search').value='';$('typeFilter').value='all';$('scopeFilter').value='all';
    hideReport();showMessage('inputHelp');
  }
  function loadDemo(){
    reset();
    for(const slot of ['before','after']){
      const s=slots[slot];s.snapshot=C.parseLock(example[slot]);s.kind='demo';s.filename='demo-'+slot+'.json';slotUI(slot);
    }
    compare(true);
  }
  function compare(demo=false){
    if(!slots.before.snapshot||!slots.after.snapshot){showMessage('selectBoth');return}
    report=C.compareLocks(slots.before.snapshot,slots.after.snapshot);page=1;severity='all';selected=null;
    $('search').value='';$('typeFilter').value='all';$('scopeFilter').value='all';$('includeNames').checked=false;$('exportState').textContent='';
    selected=report.rows[0]?.id??null;
    showMessage(demo?'demoReady':'compared');renderReport();
  }
  function setText(id,val){$(id).textContent=String(val)}
  function matches(){
    const q=$('search').value.toLocaleLowerCase().trim(),type=$('typeFilter').value,scope=$('scopeFilter').value;
    return report.rows.filter(r=>(severity==='all'||r.severity===severity)&&(type==='all'||r.type===type)&&(scope==='all'||r.scope===scope)&&
      (!q||[r.name,r.location??'',Array.isArray(r.before)?'':r.before?.version??'',Array.isArray(r.after)?'':r.after?.version??''].join(' ').toLocaleLowerCase().includes(q)));
  }
  function rowValue(r){
    if(r.type==='declaration'){
      const change=r.codes.includes('decl-kind')?t().declKindShort:r.codes.includes('decl-added')?'+':r.codes.includes('decl-removed')?'−':t().declSpecShort;
      return change;
    }
    const v=s=>s?.version==='[non-semver]'?'[…]':s?.version;
    if(r.type==='added')return '+ '+v(r.after);
    if(r.type==='removed')return '− '+v(r.before);
    if(r.type==='version')return v(r.before)+' → '+v(r.after);
    return t().kind.metadata;
  }
  function renderRow(r){
    const b=node('button','change-row'+(selected===r.id?' selected':''));b.type='button';b.dataset.rowId=r.id;b.setAttribute('aria-expanded',String(selected===r.id));b.setAttribute('aria-controls','detail');
    b.append(node('span','change-dot '+r.severity));
    const copy=node('span','change-copy'), title=node('span','change-title',r.name);
    copy.append(title);
    const sub=node('span','change-subtitle');sub.append(node('span','',t().areas[r.scope]),node('span','',t().kind[r.type]));copy.append(sub);b.append(copy);
    b.append(node('span','change-value '+r.severity,rowValue(r)));
    b.addEventListener('click',()=>{
      selected=r.id;
      for(const rowButton of $('rows').querySelectorAll('button[data-row-id]')){
        const active=rowButton.dataset.rowId===selected;rowButton.classList.toggle('selected',active);rowButton.setAttribute('aria-expanded',String(active));
      }
      renderDetails(r);
      if(window.matchMedia('(max-width:660px)').matches)$('detail').scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    });
    return b;
  }
  function renderRows(){
    if(!report)return;
    const list=matches(),pages=Math.max(1,Math.ceil(list.length/PAGE));page=Math.min(pages,Math.max(1,page));
    const visible=list.slice((page-1)*PAGE,page*PAGE);
    if(!visible.some(r=>r.id===selected))selected=visible[0]?.id??null;
    setText('matchCount',list.length+' '+t().of+' '+report.rows.length);setText('pageState',page+' / '+pages);
    $('prevPage').disabled=page===1;$('nextPage').disabled=page===pages;
    replace($('rows'),...(visible.length?visible.map(renderRow):[node('p','empty-rows',report.rows.length?t().noMatch:t().empty)]));
    for(const b of document.querySelectorAll('[data-severity]')){const active=b.dataset.severity===severity;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))}
    renderDetails(visible.find(r=>r.id===selected));
  }
  function field(dl,label,value){dl.append(node('dt','',label),node('dd','',value))}
  function renderSide(side,label,row){
    const box=node('div','diff-side');box.append(node('h4','',label));
    if(!side){box.append(node('p','detail-note',t().notPresent));return box;}
    const dl=node('dl');
    if(Array.isArray(side)){for(const p of side)field(dl,t().decl[p.kind],p.spec==='[non-semver]'?'[…]':p.spec);}
    else{
      box.append(node('p','diff-version',side.version==='[non-semver]'?'[…]':side.version));
      field(dl,t().source,t().origins[side.source]??t().notApplicable);field(dl,t().integrity,t()[side.integrity]);
      field(dl,t().script,side.script?t().yes:t().no);
      const measuredLicense=side.licenseValue==='[complex metadata]'?'[…]':side.licenseValue;
      field(dl,t().license,measuredLicense??t()[side.license]);
      const shown=v=>v==null?t().notApplicable:v==='[non-semver]'||v==='[complex metadata]'?'[…]':v;
      if(row.codes.includes('alias-changed'))field(dl,t().packageName,shown(side.packageName));
      if(row.codes.includes('engine-changed')||side.engines.node!==null||side.engines.npm!==null){
        field(dl,t().engineNode,shown(side.engines.node));field(dl,t().engineNpm,shown(side.engines.npm));
      }
      for(const k of ['os','cpu','libc'])if(row.codes.includes('platform-changed')||side.platform[k].length)
        field(dl,k,side.platform[k].length?side.platform[k].map(shown).join(', '):t().notApplicable);
      const nEdges=Object.values(side.edgeCounts).reduce((a,b)=>a+b,0);
      if(row.codes.includes('edges-changed')||nEdges>0)field(dl,t().edgeCount,nEdges);
      field(dl,t().flags,side.flags.length?side.flags.map(x=>t().flagNames[x]).join(', '):t().notApplicable);
    }
    box.append(dl);return box;
  }
  function backToRow(){
    const b=[...$('rows').querySelectorAll('button[data-row-id]')].find(x=>x.dataset.rowId===selected);
    if(b){b.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});b.focus({preventScroll:true})}
  }
  function renderDetails(r){
    const d=$('detail');if(!r){
      const empty=node('div','detail-empty');empty.append(node('span','','↖'),node('p','',t().chooseRow));replace(d,empty);return
    }
    const top=node('div','detail-top');
    let kicker=t().kind[r.type]+' / '+t().areas[r.scope];
    if(r.type==='version')kicker+=' · '+t().delta[r.delta.kind]+(r.delta.direction==='up'?' ↑':r.delta.direction==='down'?' ↓':'');
    top.append(node('span','detail-kicker',kicker),node('span','detail-sev '+r.severity,t()[r.severity]));
    const title=node('h3','detail-title',r.name),loc=node('p','detail-loc',r.location||t().areas[r.scope]);
    const diff=node('div','diff-table');diff.append(renderSide(r.before,'A · '+t().before,r),renderSide(r.after,'B · '+t().after,r));
    const head=node('p','signal-heading',t().signalHeading),signals=node('div','signals');
    for(const code of r.codes){
      const s=node('div','signal'+(reviewCodes.has(code)?' review':'')),dot=node('span'),txt=node('div');
      const [h,p]=t().signals[code]??[code,''];txt.append(node('b','',h),node('p','',p));s.append(dot,txt);signals.append(s);
    }
    const footer=node('p','detail-note',r.type==='declaration'?t().rootDeclNote:t().detailNote);
    const back=node('button','btn quiet back-row',t().goBack);back.type='button';back.addEventListener('click',backToRow);
    const children=[top,title,loc,diff,head,signals];
    if(r.edgeChanges?.count){
      const h=node('p','signal-heading',t().edgeDelta+' · '+r.edgeChanges.items.length+' '+t().of+' '+r.edgeChanges.count);
      const list=node('ul','edge-change-list');
      for(const edge of r.edgeChanges.items){
        const li=node('li');li.append(node('span','',edge.change==='added'?'+':edge.change==='removed'?'−':'~'),node('span','',edge.name),node('span','',t().decl[edge.kind]));list.append(li);
      }
      children.push(h,list);
    }
    replace(d,...children,footer,back);
  }
  function renderReport(){
    $('noResult').hidden=!!report;$('reportBody').hidden=!report;
    if(!report){$('reportBadge').hidden=true;return}
    $('reportBadge').hidden=false;
    const kinds=[slots.before.kind,slots.after.kind];
    setText('reportBadge',kinds.every(x=>x==='demo')?t().demoBadge:kinds.includes('demo')?t().mixedBadge:t().localBadge);
    const s=report.summary;setText('reviewCount',s.review);setText('allCount',t().of+' '+s.rows);
    $('meterFill').style.width=(s.rows?100*s.review/s.rows:0)+'%';
    setText('locationCount',report.before.locations+' → '+report.after.locations);
    setText('versionCount',s.version);setText('addedRemovedCount','+'+s.added+' / −'+s.removed);
    setText('metaCount',s.metadata);setText('declCount',s.declaration);setText('workCount',s.workspaceRecords);
    setText('allFilterCount',s.rows);setText('reviewFilterCount',s.review);setText('infoFilterCount',s.info);
    renderRows();
  }
  function download(ext){
    if(!report)return;
    const include=$('includeNames').checked;
    const payload=ext==='json'?JSON.stringify(C.exportReport(report,include),null,2):C.exportMarkdown(report,include);
    const url=URL.createObjectURL(new Blob([payload+'\n'],{type:ext==='json'?'application/json':'text/markdown;charset=utf-8'}));
    const a=node('a');a.href=url;a.download='lockscope-report.'+ext;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1200);
    setText('exportState',include?t().exportidentified:t().exportsafe);
  }
  for(const slot of ['before','after']){
    $(slot+'File').addEventListener('change',e=>{const file=e.target.files[0];if(file)loadFile(slot,file);e.target.value=''});
    const drop=$(slot+'Drop');
    drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('dragging')});
    drop.addEventListener('dragleave',()=>drop.classList.remove('dragging'));
    drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('dragging');const files=e.dataTransfer?.files??[];if(files.length!==1){showMessage('needOne');return}loadFile(slot,files[0])});
    $(slot+'PasteToggle').addEventListener('click',()=>{const box=$(slot+'PasteBox');box.hidden=!box.hidden;$(slot+'PasteToggle').setAttribute('aria-expanded',String(!box.hidden));if(!box.hidden)$(slot+'Paste').focus()});
    $(slot+'Apply').addEventListener('click',()=>{const box=$(slot+'PasteBox'),area=$(slot+'Paste');const token=beginInput(slot,null,'paste');completeInput(slot,token,area.value);if(slots[slot].snapshot){area.value='';box.hidden=true;$(slot+'PasteToggle').setAttribute('aria-expanded','false');$(slot+'PasteToggle').focus()}});
  }
  // Prevent a stray file drop outside the intended slot from navigating away.
  document.addEventListener('dragover',e=>e.preventDefault());
  document.addEventListener('drop',e=>e.preventDefault());
  $('loadExample').addEventListener('click',loadDemo);
  $('clear').addEventListener('click',reset);
  $('compare').addEventListener('click',()=>compare());
  $('langRu').addEventListener('click',()=>{lang='ru';renderLanguage()});
  $('langEn').addEventListener('click',()=>{lang='en';renderLanguage()});
  document.querySelectorAll('[data-severity]').forEach(btn=>btn.addEventListener('click',()=>{severity=btn.dataset.severity;page=1;renderRows()}));
  for(const id of ['search','typeFilter','scopeFilter'])$(id).addEventListener(id==='search'?'input':'change',()=>{page=1;renderRows()});
  $('prevPage').addEventListener('click',()=>{page--;renderRows()});
  $('nextPage').addEventListener('click',()=>{page++;renderRows()});
  $('jsonExport').addEventListener('click',()=>download('json'));
  $('mdExport').addEventListener('click',()=>download('md'));
  $('includeNames').addEventListener('change',()=>setText('exportState',$('includeNames').checked?t().exportWarn:''));
  renderLanguage();loadDemo();
})();
