@include('tenant.students.id-cards.templates._back-shared', [
    'card' => $card,
    'layoutMode' => 'landscape',
    'variant' => 'double-frame',
    'accent' => '#1559bd',
    'topBarBg' => '#1559bd',
    'bottomBarBg' => '#1559bd',
    'accentSoft' => '#eff6ff',
    'accentText' => '#1559bd',
])
